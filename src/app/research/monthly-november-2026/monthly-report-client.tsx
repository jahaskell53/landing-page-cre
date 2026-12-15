"use client";

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion, useInView } from "motion/react";
import { MarketBreadcrumbs } from "@/app/markets/market-page-shell";
import {
  CHART_ANIMATION_BEZIER,
  useChartAnimation,
} from "@/components/analytics/charts/use-chart-animation";
import { APP_ORIGIN } from "@/lib/app-origin";
import { RESEARCH_HUB_PATH } from "@/lib/research/bay-area-report";
import {
  BALLOT_ITEMS,
  BRIEF_SHIFTS,
  CITY_MOVERS,
  COUNTIES,
  CREXI_MONTHS,
  CREXI_TOOLTIP_MONTHS,
  CREXI_VISIBLE_MONTH_INDICES,
  ECONOMY_SIGNALS,
  EMPLOYMENT_MONTHS,
  EMPLOYMENT_TAKEAWAYS,
  EMPLOYMENT_TOOLTIP_MONTHS,
  EMPLOYMENT_VISIBLE_MONTH_INDICES,
  INVENTORY_SERIES,
  JOB_GROWTH_COUNT_SERIES,
  JOB_GROWTH_SERIES,
  MERGED_RENT_SERIES,
  MERGED_VOLUME_SERIES,
  MONTHS,
  RENT_CUTS_SERIES,
  TOOLTIP_MONTHS,
  TOP_HIRING_EMPLOYERS,
  TOP_WARN_LAYOFFS,
  UNEMPLOYMENT_GAP_INDEX,
  UNEMPLOYMENT_MONTHS,
  UNEMPLOYMENT_SA_SERIES,
  UNEMPLOYMENT_SERIES,
  UNEMPLOYMENT_TOOLTIP_MONTHS,
  UNEMPLOYMENT_VISIBLE_MONTH_INDICES,
  VISIBLE_MONTH_INDICES,
  ZONING_ITEMS,
  type CountyKey,
  type EmployerLogoId,
  type MoverWindow,
  type RentUnitTier,
} from "@/lib/research/monthly-november-2026";

type RentScale = "abs" | "rel";
type SupplyMode = "inv" | "cuts";
type EmploymentView = "unemp" | "jobs";
type UnemploymentAdj = "sa" | "nsa";
type EmploymentScale = "pct" | "abs";
type PolicyTab = "ballot" | "zoning";

type LineSeries = {
  key: CountyKey;
  name: string;
  lightColor: string;
  darkColor: string;
  values: readonly (number | null)[];
  rawValues?: readonly (number | null)[];
  volumeValues?: readonly (number | null)[];
};

/**
 * Renders lightweight inline Markdown (**bold** and *italic*) inside report copy
 * without raw HTML injection. Plain strings without markers pass straight through.
 */
function renderFormattedText(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-gray-900 dark:text-gray-100"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function smoothPath(pts: readonly [number, number][]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]}`;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

function toneTextClass(
  tone: "accent" | "success" | "warning" | "error",
): string {
  switch (tone) {
    case "accent":
      return "text-blue-900 dark:text-blue-400";
    case "success":
      return "text-emerald-700 dark:text-emerald-400";
    case "warning":
      return "text-amber-700 dark:text-amber-400";
    case "error":
      return "text-red-600 dark:text-red-400";
  }
}

function SegmentedSwitch<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex self-start rounded-lg bg-gray-200/70 p-0.5 text-xs font-medium dark:bg-gray-800/90"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 transition-all ${
              active
                ? "bg-white text-gray-900 shadow-xs dark:bg-gray-950 dark:text-gray-100"
                : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function SmoothCountyChart({
  series,
  labels = MONTHS,
  tooltipLabels = TOOLTIP_MONTHS,
  visibleIndices = VISIBLE_MONTH_INDICES,
  gapIndex = 7,
  height = 245,
  yMinOverride,
  yMaxOverride,
  step,
  showDelta = false,
  formatY,
  formatEnd,
  formatTooltip,
  formatRaw = (raw) => `$${Math.round(raw).toLocaleString()}`,
  volumeLabel,
  animationKey = "default",
  ariaLabel,
}: {
  series: readonly LineSeries[];
  labels?: readonly string[];
  tooltipLabels?: readonly string[];
  visibleIndices?: ReadonlySet<number>;
  gapIndex?: number | null;
  height?: number;
  yMinOverride?: number;
  yMaxOverride?: number;
  step: number;
  showDelta?: boolean;
  formatY: (v: number) => string;
  formatEnd: (v: number, raw?: number | null) => string;
  formatTooltip: (v: number, raw?: number | null) => string;
  formatRaw?: (raw: number) => string;
  volumeLabel?: string;
  animationKey?: string;
  ariaLabel: string;
}) {
  const [selectedKey, setSelectedKey] = useState<CountyKey | null>(null);
  const [hoverKey, setHoverKey] = useState<CountyKey | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [isDark, setIsDark] = useState(false);
  const plotRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(plotRef, { once: true, amount: 0.25 });
  const { isAnimationActive, animationDuration } = useChartAnimation();
  const clipId = `county-chart-reveal-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const sync = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const isolatedKey = hoverKey ?? selectedKey;
  const hasVolumeCapability = series.some(
    (s) =>
      s.volumeValues &&
      s.volumeValues.some((v) => v !== null && v !== undefined),
  );
  const activeVolSeries = isolatedKey
    ? series.find(
        (s) =>
          s.key === isolatedKey &&
          s.volumeValues &&
          s.volumeValues.some((v) => v !== null && v !== undefined),
      )
    : undefined;
  const activeVolValues = activeVolSeries?.volumeValues ?? null;
  const volNums = activeVolValues
    ? activeVolValues.filter((v): v is number => v !== null && v !== undefined)
    : [];
  const volMaxRaw = volNums.length > 0 ? Math.max(...volNums, 1) : 1;
  const volStep =
    volMaxRaw > 800
      ? 500
      : volMaxRaw > 300
        ? 200
        : volMaxRaw > 120
          ? 100
          : volMaxRaw > 40
            ? 50
            : 10;
  const volTop = Math.ceil((volMaxRaw * 1.35) / volStep) * volStep;

  const W = 720;
  const H = height;
  const pad = { t: 14, r: hasVolumeCapability ? 46 : 16, b: 30, l: 52 };
  const pW = W - pad.l - pad.r;
  const pH = H - pad.t - pad.b;

  const allVals: number[] = [];
  for (const s of series) {
    for (const v of s.values) {
      if (v !== null) allVals.push(v);
    }
  }
  const yMin =
    yMinOverride !== undefined
      ? yMinOverride
      : Math.floor((Math.min(...allVals) * 0.9) / step) * step;
  const yMax =
    yMaxOverride !== undefined
      ? yMaxOverride
      : Math.ceil((Math.max(...allVals) * 1.06) / step) * step;

  const xp = (i: number) => pad.l + (i / (labels.length - 1)) * pW;
  const yp = (v: number) => pad.t + pH - ((v - yMin) / (yMax - yMin)) * pH;
  const stepX = pW / (labels.length - 1);
  const barW = Math.min(26, stepX * 0.56);

  const safeHoverIdx =
    hoverIdx !== null && hoverIdx < labels.length ? hoverIdx : null;
  const activeHoverRows =
    safeHoverIdx !== null
      ? series
          .filter(
            (s) =>
              s.values[safeHoverIdx] !== null &&
              s.values[safeHoverIdx] !== undefined,
          )
          .sort(
            (a, b) =>
              (b.values[safeHoverIdx] ?? 0) - (a.values[safeHoverIdx] ?? 0),
          )
      : [];

  return (
    <div className="space-y-6">
      {/* Interactive 4-County Legend Chips */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {series.map((s) => {
          const color = isDark ? s.darkColor : s.lightColor;
          const latest = s.values[s.values.length - 1];
          const latestRaw = s.rawValues
            ? s.rawValues[s.rawValues.length - 1]
            : null;
          const dimmed = isolatedKey !== null && isolatedKey !== s.key;
          const isSelected = selectedKey === s.key;
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={isSelected}
              onMouseEnter={() => setHoverKey(s.key)}
              onMouseLeave={() => setHoverKey(null)}
              onClick={() =>
                setSelectedKey((cur) => (cur === s.key ? null : s.key))
              }
              className={`cursor-pointer rounded-xl border bg-gray-50/70 px-3.5 py-2.5 text-left transition-opacity dark:bg-gray-900/60 ${
                isSelected
                  ? "border-gray-400 dark:border-gray-600"
                  : "border-gray-200/80 dark:border-gray-800"
              } ${dimmed ? "opacity-45" : "opacity-100"}`}
            >
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate">{s.name}</span>
              </div>
              <div className="mt-1 tabular-nums">
                <span className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {latest !== null ? formatEnd(latest, latestRaw) : "—"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full-width SVG Plot + Inline Hover Readout */}
      <div ref={plotRef} className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label={ariaLabel}
        >
          {isAnimationActive ? (
            <defs>
              <clipPath id={clipId}>
                <motion.rect
                  key={animationKey}
                  x={pad.l - 8}
                  y={0}
                  height={H}
                  initial={{ width: 0 }}
                  animate={{ width: isInView ? pW + 16 : 0 }}
                  transition={{
                    duration: animationDuration / 1000,
                    ease: CHART_ANIMATION_BEZIER,
                  }}
                />
              </clipPath>
            </defs>
          ) : null}
          {activeVolValues
            ? activeVolValues.map((vol, i) => {
                if (vol === null || vol === undefined || vol <= 0) return null;
                const barH = Math.max(2, (vol / volTop) * pH);
                const x1 = Math.max(pad.l, xp(i) - barW / 2);
                const x2 = Math.min(W - pad.r, xp(i) + barW / 2);
                const active = safeHoverIdx === i;
                return (
                  <rect
                    key={`vol-${i}`}
                    x={x1}
                    y={pad.t + pH - barH}
                    width={Math.max(2, x2 - x1)}
                    height={barH}
                    rx={2}
                    fill={
                      isDark
                        ? active
                          ? "rgba(148, 163, 184, 0.3)"
                          : "rgba(148, 163, 184, 0.16)"
                        : active
                          ? "rgba(148, 163, 184, 0.38)"
                          : "rgba(148, 163, 184, 0.22)"
                    }
                  />
                );
              })
            : null}

          {[0, 0.5, 1].map((t) => {
            const v = yMin + (yMax - yMin) * t;
            const y = yp(v);
            return (
              <g key={t}>
                <line
                  x1={pad.l}
                  y1={y}
                  x2={W - pad.r}
                  y2={y}
                  className="stroke-gray-200 dark:stroke-gray-800"
                  strokeWidth={1}
                  opacity={t === 0 ? 0.9 : 0.55}
                />
                <text
                  x={pad.l - 12}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={12}
                  className="fill-gray-500 dark:fill-gray-400"
                >
                  {formatY(v)}
                </text>
                {activeVolValues ? (
                  <text
                    x={W - pad.r + 8}
                    y={y + 4}
                    textAnchor="start"
                    fontSize={11}
                    className="fill-gray-400 dark:fill-gray-500"
                  >
                    {Math.round(volTop * t).toLocaleString()}
                  </text>
                ) : null}
              </g>
            );
          })}

          {yMin < 0 && yMax > 0 ? (
            <line
              x1={pad.l}
              y1={yp(0)}
              x2={W - pad.r}
              y2={yp(0)}
              className="stroke-gray-500 dark:stroke-gray-400"
              strokeWidth={1.5}
              strokeDasharray="4,4"
              opacity={0.85}
            />
          ) : null}

          {labels.map((m, i) =>
            visibleIndices.has(i) ? (
              <text
                key={`${m}-${i}`}
                x={xp(i)}
                y={H - 6}
                textAnchor="middle"
                fontSize={12}
                className="fill-gray-500 dark:fill-gray-400"
              >
                {m}
              </text>
            ) : null,
          )}

          {safeHoverIdx !== null ? (
            <line
              x1={xp(safeHoverIdx)}
              y1={pad.t}
              x2={xp(safeHoverIdx)}
              y2={H - pad.b}
              className="stroke-gray-500 dark:stroke-gray-400"
              strokeWidth={1.25}
              strokeDasharray="4,3"
              opacity={0.8}
            />
          ) : null}

          <g clipPath={isAnimationActive ? `url(#${clipId})` : undefined}>
            {series.map((s) => {
              const color = isDark ? s.darkColor : s.lightColor;
              const pre: [number, number][] = [];
              const post: [number, number][] = [];
              s.values.forEach((v, i) => {
                if (v === null) return;
                if (gapIndex === null || i < gapIndex) pre.push([xp(i), yp(v)]);
                else post.push([xp(i), yp(v)]);
              });
              const lastVal = s.values[s.values.length - 1];
              const dimmed = isolatedKey !== null && isolatedKey !== s.key;
              return (
                <g
                  key={s.key}
                  style={{
                    opacity: dimmed ? 0.14 : 1,
                    transition: "opacity 180ms ease",
                  }}
                >
                  {pre.length > 1 ? (
                    <path
                      d={smoothPath(pre)}
                      fill="none"
                      stroke={color}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    />
                  ) : null}
                  {post.length > 1 ? (
                    <path
                      d={smoothPath(post)}
                      fill="none"
                      stroke={color}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    />
                  ) : null}
                  {gapIndex !== null &&
                  gapIndex > 0 &&
                  gapIndex < s.values.length - 1 &&
                  s.values[gapIndex - 1] !== null &&
                  s.values[gapIndex + 1] !== null ? (
                    <line
                      x1={xp(gapIndex - 1)}
                      y1={yp(s.values[gapIndex - 1] as number)}
                      x2={xp(gapIndex + 1)}
                      y2={yp(s.values[gapIndex + 1] as number)}
                      stroke={color}
                      strokeWidth={2}
                      strokeDasharray="4,4"
                      opacity={0.85}
                    />
                  ) : null}
                  {lastVal !== null ? (
                    <circle
                      cx={xp(s.values.length - 1)}
                      cy={yp(lastVal)}
                      r={4}
                      fill={color}
                      className="stroke-white dark:stroke-gray-950"
                      strokeWidth={2}
                    />
                  ) : null}
                  {safeHoverIdx !== null &&
                  s.values[safeHoverIdx] !== null &&
                  s.values[safeHoverIdx] !== undefined ? (
                    <circle
                      cx={xp(safeHoverIdx)}
                      cy={yp(s.values[safeHoverIdx] as number)}
                      r={4.5}
                      fill={color}
                      className="stroke-white dark:stroke-gray-950"
                      strokeWidth={2}
                    />
                  ) : null}
                </g>
              );
            })}
          </g>

          {labels.map((m, i) => {
            if (
              !series.some(
                (s) => s.values[i] !== null && s.values[i] !== undefined,
              )
            )
              return null;
            const bx = i === 0 ? pad.l : xp(i) - stepX / 2;
            const bw =
              i === 0 || i === labels.length - 1 ? stepX / 2 + 8 : stepX;
            return (
              <rect
                key={`${m}-${i}`}
                x={bx}
                y={pad.t}
                width={bw}
                height={pH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })}
        </svg>

        {/* Clean Floating Month Summary Pill */}
        {safeHoverIdx !== null && activeHoverRows.length > 0 ? (
          <div
            className={`pointer-events-none absolute top-2 z-10 min-w-[180px] rounded-xl border border-gray-200/90 bg-white/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur dark:border-gray-800 dark:bg-gray-950/95 ${
              safeHoverIdx >= Math.floor(labels.length / 2)
                ? "left-14"
                : "right-4"
            }`}
          >
            <div className="mb-1.5 border-b border-gray-200/80 pb-1 font-semibold text-gray-900 dark:border-gray-800 dark:text-gray-100">
              {tooltipLabels[safeHoverIdx] ?? labels[safeHoverIdx]}
            </div>
            <div className="space-y-1 tabular-nums">
              {activeHoverRows.map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                    <span
                      className="size-2 rounded-full"
                      style={{
                        backgroundColor: isDark ? s.darkColor : s.lightColor,
                      }}
                    />
                    {s.name}
                  </span>
                  <strong className="font-semibold text-gray-900 dark:text-gray-100">
                    {formatTooltip(
                      s.values[safeHoverIdx] as number,
                      s.rawValues ? s.rawValues[safeHoverIdx] : null,
                    )}
                  </strong>
                </div>
              ))}
              {activeVolSeries &&
              activeVolValues?.[safeHoverIdx] !== null &&
              activeVolValues?.[safeHoverIdx] !== undefined ? (
                <div className="mt-1 flex items-center justify-between gap-4 border-t border-gray-200/80 pt-1 text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <span>{activeVolSeries.name} vol</span>
                  <strong className="font-semibold text-gray-700 dark:text-gray-300">
                    {(activeVolValues[safeHoverIdx] as number).toLocaleString()}
                    {volumeLabel ? ` ${volumeLabel}` : ""}
                  </strong>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

type MoverEntry = {
  city: string;
  rent: string;
  change: number;
};

function CityMoversGrid({
  groups,
  maxMoverAbs,
  animationKey,
}: {
  groups: readonly {
    title: string;
    items: readonly MoverEntry[];
    kind: "rising" | "softening" | "slowest";
  }[];
  maxMoverAbs: number;
  animationKey: string;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(gridRef, { once: true, amount: 0.25 });
  const { isAnimationActive, animationDuration } = useChartAnimation();

  return (
    <div ref={gridRef} className="grid grid-cols-1 gap-10 md:grid-cols-2">
      {groups.map((group) => (
        <div key={group.title} className="space-y-4">
          <p
            className={`text-xs font-semibold tracking-[0.12em] uppercase ${
              group.kind === "rising"
                ? "text-emerald-700 dark:text-emerald-400"
                : group.kind === "softening"
                  ? "text-red-600 dark:text-red-400"
                  : "text-gray-500 dark:text-gray-400"
            }`}
          >
            {group.title}
          </p>
          <div className="space-y-4">
            {group.items.map((r) => {
              const pct = Math.max(
                10,
                Math.round((Math.abs(r.change) / maxMoverAbs) * 100),
              );
              const valColor =
                group.kind === "rising"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : r.change < 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-gray-600 dark:text-gray-300";
              const barColor =
                group.kind === "rising"
                  ? "bg-emerald-600 dark:bg-emerald-400"
                  : r.change < 0
                    ? "bg-red-500 dark:bg-red-400"
                    : "bg-gray-400 dark:bg-gray-500";
              return (
                <div key={r.city} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-sm tabular-nums">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {r.city}{" "}
                      <span className="ml-1.5 text-xs font-normal text-gray-500 dark:text-gray-400">
                        {r.rent}
                      </span>
                    </span>
                    <span className={`font-semibold ${valColor}`}>
                      {r.change > 0 ? "+" : ""}
                      {r.change.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200/80 dark:bg-gray-800">
                    {isAnimationActive ? (
                      <motion.div
                        key={`${animationKey}-${r.city}`}
                        className={`h-full rounded-full ${barColor}`}
                        initial={{ width: 0 }}
                        animate={{ width: isInView ? `${pct}%` : 0 }}
                        transition={{
                          duration: animationDuration / 1000,
                          ease: CHART_ANIMATION_BEZIER,
                        }}
                      />
                    ) : (
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const EMPLOYER_LOGO_SRC: Record<EmployerLogoId, string> = {
  nvidia: "/images/employers/nvidia.svg",
  anthropic: "/images/employers/anthropic.svg",
  openai: "/images/employers/openai.svg",
  databricks: "/images/employers/databricks.svg",
  replit: "/images/employers/replit.svg",
  skydio: "/images/employers/skydio.png",
  sunday: "/images/employers/sunday.png",
  kaiser: "/images/employers/kaiser.svg",
  aeg: "/images/employers/aeg.svg",
  covenant: "/images/employers/covenant.png",
  leemah: "/images/employers/leemah.png",
  wisk: "/images/employers/wisk.svg",
  oracle: "/images/employers/oracle.svg",
  uber: "/images/employers/uber.svg",
  jabil: "/images/employers/jabil.png",
  visa: "/images/employers/visa.svg",
};

function EmployerLogo({ id }: { id: EmployerLogoId }) {
  return (
    <span
      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200/80 bg-white p-1.5 dark:border-gray-700/80 dark:bg-white"
      aria-hidden="true"
    >
      <img
        src={EMPLOYER_LOGO_SRC[id]}
        alt=""
        className="size-full rounded-[6px] object-contain"
        loading="lazy"
      />
    </span>
  );
}

export function MonthlyReportClient() {
  const [bed, setBed] = useState<1 | 2>(1);
  const [rentTier, setRentTier] = useState<RentUnitTier>("5_50");
  const [rentScale, setRentScale] = useState<RentScale>("rel");
  const [supplyMode, setSupplyMode] = useState<SupplyMode>("inv");
  const [supplyScale, setSupplyScale] = useState<RentScale>("abs");
  const [moverWindow, setMoverWindow] = useState<MoverWindow>("ytd");
  const [empView, setEmpView] = useState<EmploymentView>("unemp");
  const [unempAdj, setUnempAdj] = useState<UnemploymentAdj>("sa");
  const [empScale, setEmpScale] = useState<EmploymentScale>("pct");
  const [policyTab, setPolicyTab] = useState<PolicyTab>("ballot");
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = Math.max(1, h.scrollHeight - h.clientHeight);
      setScrollPct(Math.min(100, (h.scrollTop / max) * 100));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bedLabel = bed === 1 ? "1-Bedroom" : "2-Bedroom";
  const isRelativeRent = rentScale === "rel";
  const fmtRel = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
  const fmtRelAxis = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v)}%`;
  const fmtPp = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)} pp`;
  const fmtPpAxis = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v)} pp`;
  const fmtRent = (v: number) =>
    `$${(Math.round(v / 100) * 100).toLocaleString()}`;

  const rentSeries: LineSeries[] = COUNTIES.map((c) => {
    const raw = MERGED_RENT_SERIES[rentTier][bed][c.key];
    const volumeValues = MERGED_VOLUME_SERIES[rentTier][bed][c.key];
    if (!isRelativeRent) {
      return { ...c, values: raw, volumeValues };
    }
    const base = raw.find((v) => v !== null) ?? null;
    return {
      ...c,
      values: raw.map((v) =>
        v === null || !base ? null : ((v - base) / base) * 100,
      ),
      rawValues: raw,
      volumeValues,
    };
  });

  const relRentVals = isRelativeRent
    ? rentSeries.flatMap((s) => s.values.filter((v): v is number => v !== null))
    : [];
  const relMinRaw = relRentVals.length > 0 ? Math.min(0, ...relRentVals) : 0;
  const relMaxRaw = relRentVals.length > 0 ? Math.max(10, ...relRentVals) : 30;
  const relYMin = relMinRaw < 0 ? Math.floor(relMinRaw / 5) * 5 : 0;
  const relYMax = Math.ceil((relMaxRaw + 2) / 5) * 5;

  const isRelativeSupply = supplyScale === "rel";
  const supplySeries: LineSeries[] = COUNTIES.map((c) => {
    const raw =
      supplyMode === "inv"
        ? INVENTORY_SERIES[bed][c.key]
        : RENT_CUTS_SERIES[c.key];
    if (!isRelativeSupply) {
      return { ...c, values: raw };
    }
    const base = raw.find((v) => v !== null) ?? null;
    if (supplyMode === "inv") {
      return {
        ...c,
        values: raw.map((v) =>
          v === null || !base ? null : ((v - base) / base) * 100,
        ),
        rawValues: raw,
      };
    }
    return {
      ...c,
      values: raw.map((v) => (v === null || base === null ? null : v - base)),
      rawValues: raw,
    };
  });

  const relSupplyVals = isRelativeSupply
    ? supplySeries.flatMap((s) =>
        s.values.filter((v): v is number => v !== null),
      )
    : [];
  const relSupplyStep = supplyMode === "inv" ? 10 : 5;
  const relSupplyMin =
    relSupplyVals.length > 0
      ? Math.floor((Math.min(0, ...relSupplyVals) - 2) / relSupplyStep) *
        relSupplyStep
      : -10;
  const relSupplyMax =
    relSupplyVals.length > 0
      ? Math.ceil((Math.max(5, ...relSupplyVals) + 2) / relSupplyStep) *
        relSupplyStep
      : 10;

  const isUnempView = empView === "unemp";
  const isUnempSa = isUnempView && unempAdj === "sa";
  const isJobCountView = empView === "jobs" && empScale === "abs";
  const fmtJobPct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
  const fmtJobCount = (v: number) =>
    `${v > 0 ? "+" : ""}${Math.round(v).toLocaleString()}`;
  const fmtJobAxisK = (v: number) =>
    v === 0 ? "0" : `${v > 0 ? "+" : ""}${Math.round(v / 1000)}K`;
  const employmentSeries: LineSeries[] = COUNTIES.map((c) => ({
    ...c,
    values: isUnempView
      ? isUnempSa
        ? UNEMPLOYMENT_SA_SERIES[c.key]
        : UNEMPLOYMENT_SERIES[c.key]
      : isJobCountView
        ? JOB_GROWTH_COUNT_SERIES[c.key]
        : JOB_GROWTH_SERIES[c.key],
    rawValues: isUnempView
      ? undefined
      : isJobCountView
        ? JOB_GROWTH_SERIES[c.key]
        : JOB_GROWTH_COUNT_SERIES[c.key],
  }));

  const movers = CITY_MOVERS[moverWindow][bed];
  const maxMoverAbs = Math.max(
    ...movers.rising.map((m) => Math.abs(m.change)),
    ...movers.lagging.map((m) => Math.abs(m.change)),
    moverWindow === "ytd" ? 20 : 7,
  );

  const policyRows = policyTab === "ballot" ? BALLOT_ITEMS : ZONING_ITEMS;

  return (
    <div className="bg-gray-50/70 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* Subtle Scroll Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 z-50 h-0.5 bg-blue-900 transition-[width] duration-75 dark:bg-blue-400"
        style={{ width: `${scrollPct}%` }}
      />

      {/* Hero Band */}
      <section className="border-b border-gray-200/80 bg-white dark:border-gray-800 dark:bg-gray-950">
        <div className="mx-auto max-w-4xl px-6 pt-12 pb-16 sm:px-10 sm:pt-16 sm:pb-20">
          <MarketBreadcrumbs
            items={[
              { label: "Research", href: RESEARCH_HUB_PATH },
              { label: "November Report" },
            ]}
          />

          <p className="mt-2 text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
            November 2026
          </p>

          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-gray-900 sm:text-5xl sm:leading-[1.08] dark:text-gray-100">
            Bay Area Mid-Market Multifamily Intelligence
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 dark:text-gray-400">
            San Francisco, San Mateo, Santa Clara, and Alameda counties.
          </p>

          {/* Clean Section Jump Links */}
          <nav
            aria-label="Report sections"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-gray-500 dark:text-gray-400"
          >
            <a
              href="#brief"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Brief
            </a>
            <a
              href="#rents"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Rents
            </a>
            <a
              href="#economy"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Employment
            </a>
            <a
              href="#policy"
              className="transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Policy &amp; Zoning
            </a>
          </nav>
        </div>
      </section>

      {/* Main Editorial Flow */}
      <main className="mx-auto max-w-4xl px-6 sm:px-10">
        {/* 01 · EXECUTIVE SUMMARY */}
        <section
          id="brief"
          className="scroll-mt-20 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800"
        >
          <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
            Brief
          </h2>

          <div className="mt-12 divide-y divide-gray-200/80 dark:divide-gray-800">
            {BRIEF_SHIFTS.map((item) => (
              <div
                key={item.title}
                className="grid grid-cols-1 gap-1.5 py-6 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-baseline sm:gap-8"
              >
                <div className="sm:col-span-5">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {item.title}
                  </h3>
                  <a
                    href={item.href}
                    onClick={() => {
                      if (item.href === "#supply") setSupplyMode("inv");
                      if (
                        item.href === "#policy" ||
                        item.href === "#redwood-city-measure-e"
                      ) {
                        setPolicyTab("ballot");
                      }
                    }}
                    className="mt-1 inline-block text-xs font-medium text-blue-900 transition-colors hover:underline dark:text-blue-400"
                  >
                    {item.linkLabel}
                  </a>
                </div>
                <p className="text-[15px] leading-relaxed text-gray-600 sm:col-span-7 dark:text-gray-400">
                  {renderFormattedText(item.body)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 02 · RENTAL MARKET & SUPPLY */}
        <section
          id="rents"
          className="scroll-mt-20 space-y-16 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
              Rents
            </h2>
          </div>

          {/* Visual 1: County Rent Curve */}
          <div className="space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {isRelativeRent
                  ? "County Rent Trends (YoY)"
                  : "County Median Asking Rent"}
              </h3>
              <div className="flex flex-wrap gap-2">
                <SegmentedSwitch
                  ariaLabel="Building size"
                  value={rentTier}
                  onChange={setRentTier}
                  options={[
                    { value: "2_4", label: "2–4u" },
                    { value: "5_50", label: "5–50u" },
                    { value: "50_plus", label: "50+ REIT" },
                  ]}
                />
                <SegmentedSwitch
                  ariaLabel="Bedroom filter"
                  value={bed}
                  onChange={setBed}
                  options={[
                    { value: 1, label: "1-Bedroom" },
                    { value: 2, label: "2-Bedroom" },
                  ]}
                />
                <SegmentedSwitch
                  ariaLabel="Rent chart scale"
                  value={rentScale}
                  onChange={setRentScale}
                  options={[
                    { value: "rel", label: "% Change" },
                    { value: "abs", label: "$ Rent" },
                  ]}
                />
              </div>
            </div>
            <SmoothCountyChart
              series={rentSeries}
              labels={CREXI_MONTHS}
              tooltipLabels={CREXI_TOOLTIP_MONTHS}
              visibleIndices={CREXI_VISIBLE_MONTH_INDICES}
              gapIndex={null}
              height={245}
              yMinOverride={isRelativeRent ? relYMin : undefined}
              yMaxOverride={isRelativeRent ? relYMax : undefined}
              step={isRelativeRent ? 5 : 500}
              showDelta={!isRelativeRent}
              formatY={
                isRelativeRent
                  ? fmtRelAxis
                  : (v) => `$${Math.round(v).toLocaleString()}`
              }
              formatEnd={isRelativeRent ? fmtRel : fmtRent}
              formatRaw={fmtRent}
              formatTooltip={
                isRelativeRent
                  ? (v, raw) =>
                      raw ? `${fmtRel(v)} (${fmtRent(raw)})` : fmtRel(v)
                  : fmtRent
              }
              volumeLabel="listings"
              animationKey={`${rentTier}-${bed}-${rentScale}`}
              ariaLabel={`Median asking rent by county for ${bedLabel} apartments`}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {rentTier === "2_4"
                ? "Median asking rent · all bath counts · 2–4 unit apartments · unfurnished · deduplicated Crexi + Zillow pool (Feb–Nov ’26; Nov ’25–Jan ’26 & Sep ’26 Crexi building-median chained) · select a county to view volume."
                : rentTier === "5_50"
                  ? "Median asking rent · all bath counts · 5–50 unit apartments · unfurnished · deduplicated Crexi + Zillow pool (Feb–Nov ’26; Nov ’25–Jan ’26 & Sep ’26 Crexi building-median chained) · select a county to view volume."
                  : "Median asking rent · all bath counts · 50+ unit (REIT) apartments · unfurnished · deduplicated Crexi + Zillow pool (Mar–Nov ’26; Nov ’25–Feb ’26 & Sep ’26 Crexi building-median chained) · select a county to view volume."}
            </p>
            <div className="border-t border-gray-200/70 pt-5 dark:border-gray-800">
              <p className="text-xs font-semibold tracking-[0.12em] text-gray-500 uppercase dark:text-gray-400">
                Key takeaways
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                <li>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    SF hit a rent-to-income ceiling in Q4.
                  </span>{" "}
                  Return-to-office mandates and AI hiring absorbed core
                  submarkets fast, but asking rents stalled once 1BRs crossed
                  ~$4,000/mo—stretching days-on-market and forcing operators to
                  trim ask prices.
                </li>
                <li>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    Spillover tightened non-SF submarkets, with growth shifting
                    to 2BRs.
                  </span>{" "}
                  Priced-out SF commuters kept outer-county occupancy high,
                  while softer legacy-tech hiring capped 1BR pricing power and
                  pushed demand into 2BR roommate and family layouts.
                </li>
                <li>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    Class A REITs widened the spread over mid-market stock.
                  </span>{" "}
                  Amenity-rich 50+ unit communities captured high-earner
                  relocations at a steep premium, leaving 2–50u walk-ups room to
                  backfill value-conscious renters without matching Class A
                  concessions.
                </li>
              </ul>
            </div>
          </div>

          {/* Visual 2: Supply / Cuts */}
          <div
            id="supply"
            className="scroll-mt-20 space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {supplyMode === "inv"
                  ? isRelativeSupply
                    ? "County Weekly Inventory Change"
                    : "County Weekly Inventory"
                  : isRelativeSupply
                    ? "County Price Cuts Change"
                    : "County Price Cuts"}
              </h3>
              <div className="flex flex-wrap gap-2">
                <SegmentedSwitch
                  ariaLabel="Supply metric"
                  value={supplyMode}
                  onChange={setSupplyMode}
                  options={[
                    { value: "inv", label: "Available Units" },
                    { value: "cuts", label: "Price Cuts" },
                  ]}
                />
                <SegmentedSwitch
                  ariaLabel="Supply chart scale"
                  value={supplyScale}
                  onChange={setSupplyScale}
                  options={[
                    { value: "abs", label: "Actual" },
                    { value: "rel", label: "Change" },
                  ]}
                />
              </div>
            </div>
            <SmoothCountyChart
              series={supplySeries}
              height={225}
              yMinOverride={isRelativeSupply ? relSupplyMin : 0}
              yMaxOverride={
                isRelativeSupply
                  ? relSupplyMax
                  : supplyMode === "cuts"
                    ? 50
                    : undefined
              }
              step={
                isRelativeSupply
                  ? relSupplyStep
                  : supplyMode === "inv"
                    ? 500
                    : 10
              }
              showDelta={!isRelativeSupply && supplyMode === "inv"}
              formatY={
                isRelativeSupply
                  ? supplyMode === "inv"
                    ? fmtRelAxis
                    : fmtPpAxis
                  : (v) =>
                      supplyMode === "inv"
                        ? `${Math.round(v).toLocaleString()}`
                        : `${Math.round(v)}%`
              }
              formatEnd={
                isRelativeSupply
                  ? supplyMode === "inv"
                    ? fmtRel
                    : fmtPp
                  : (v) =>
                      supplyMode === "inv"
                        ? `${Math.round(v).toLocaleString()}/wk`
                        : `${v.toFixed(1)}%`
              }
              formatRaw={(raw) =>
                supplyMode === "inv"
                  ? `${Math.round(raw).toLocaleString()}/wk`
                  : `${raw.toFixed(1)}%`
              }
              formatTooltip={
                isRelativeSupply
                  ? supplyMode === "inv"
                    ? (v, raw) =>
                        raw !== null && raw !== undefined
                          ? `${fmtRel(v)} (${Math.round(raw).toLocaleString()}/wk)`
                          : fmtRel(v)
                    : (v, raw) =>
                        raw !== null && raw !== undefined
                          ? `${fmtPp(v)} (${raw.toFixed(1)}%)`
                          : fmtPp(v)
                  : (v) =>
                      supplyMode === "inv"
                        ? `${Math.round(v).toLocaleString()}/wk`
                        : `${v.toFixed(1)}%`
              }
              animationKey={`${supplyMode}-${supplyScale}-${supplyMode === "inv" ? bed : "all"}`}
              ariaLabel="County rental supply and pricing stress"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {supplyMode === "inv"
                ? "All Zillow apartment listings (REIT & non-REIT) · Mar–Nov ’26 (complete weekly runs only)."
                : "Share of all Zillow apartment listings (REIT & non-REIT) active 7+ days that cut asking rent by ≥2% during the month (excludes <2% algorithmic tweaks; Aug & Oct reflect non-REIT 7+ day re-scrapes only)."}
            </p>
            <div className="border-t border-gray-200/70 pt-5 dark:border-gray-800">
              <p className="text-xs font-semibold tracking-[0.12em] text-gray-500 uppercase dark:text-gray-400">
                Key takeaways
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                <li>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    SF’s inventory build is concentrated above $4,000/mo, not
                    across the board.
                  </span>{" "}
                  Sub-$4k SF units absorbed at the same pace as outer counties,
                  while $4k+ non-REIT listings and Class A REIT availabilities
                  stacked up as landlords tested pricing ahead of demand.
                </li>
                <li>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    Seasonality lifted cuts Bay-wide; SF over-pricing pushed
                    cuts to 45.4%.
                  </span>{" "}
                  Winter leasing slowdown lifted ≥2% price cuts to 25.8%–33.7%
                  across the East Bay, Peninsula, and South Bay—while SF reached
                  45.4% across all apartments (32% non-REIT, led by $4k+ units).
                </li>
                <li>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    Outer counties drained inventory via spillover without
                    matching SF concessions.
                  </span>{" "}
                  With face rents well below SF’s rent-to-income ceiling,
                  priced-out SF commuters and steady local absorption kept
                  available stock tight and preserved renewal pricing power.
                </li>
              </ul>
            </div>
          </div>

          {/* Visual 3: City Spotlight */}
          <div>
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                  City Movers
                </h3>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {moverWindow === "mom"
                    ? "All unfurnished apartments (REIT & non-REIT) · same-building change, Oct–Nov ’26"
                    : "All unfurnished apartments (REIT & non-REIT) · same-building median change, Mar–Nov ’26"}
                </p>
              </div>
              <div className="shrink-0">
                <SegmentedSwitch
                  ariaLabel="City movers timeframe"
                  value={moverWindow}
                  onChange={setMoverWindow}
                  options={[
                    { value: "ytd", label: "YTD" },
                    { value: "mom", label: "This Month" },
                  ]}
                />
              </div>
            </div>

            <CityMoversGrid
              groups={[
                {
                  title: "Fastest Rising",
                  items: movers.rising,
                  kind: "rising",
                },
                {
                  title: moverWindow === "mom" ? "Softening" : "Slowest Growth",
                  items: movers.lagging,
                  kind: moverWindow === "mom" ? "softening" : "slowest",
                },
              ]}
              maxMoverAbs={maxMoverAbs}
              animationKey={`${moverWindow}-${bed}`}
            />
          </div>
        </section>

        {/* 04 · LOCAL ECONOMY */}
        <section
          id="economy"
          className="scroll-mt-20 space-y-12 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
              Employment
            </h2>
          </div>

          <div className="divide-y divide-gray-200/80 border-y border-gray-200/80 dark:divide-gray-800 dark:border-gray-800">
            {ECONOMY_SIGNALS.map((row) => (
              <div
                key={row.county}
                className="grid grid-cols-1 gap-5 py-7 sm:grid-cols-12 sm:gap-8"
              >
                <div className="sm:col-span-3">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {row.county}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-3 tabular-nums sm:col-span-3 sm:grid-cols-1 sm:gap-3">
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {row.metric1}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {row.label1}
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {row.metric2}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {row.label2}
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {row.metric3}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {row.label3}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm sm:col-span-6">
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {row.summary}
                  </p>
                  <p className="leading-relaxed text-gray-600 dark:text-gray-400">
                    {renderFormattedText(row.detail)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-10 dark:border-gray-800 dark:bg-gray-900/50">
            <div className="flex flex-col gap-5 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {isUnempView
                  ? isUnempSa
                    ? "County Unemployment Rate (Seasonally Adjusted)"
                    : "County Unemployment Rate (Unadjusted)"
                  : isJobCountView
                    ? "County Net Jobs Added (YoY)"
                    : "County Net Jobs Growth (YoY)"}
              </h3>
              <div className="flex flex-wrap gap-2">
                <SegmentedSwitch
                  ariaLabel="Employment chart metric"
                  value={empView}
                  onChange={setEmpView}
                  options={[
                    { value: "unemp", label: "Unemployment" },
                    { value: "jobs", label: "Net Jobs (YoY)" },
                  ]}
                />
                {isUnempView ? (
                  <SegmentedSwitch
                    ariaLabel="Unemployment seasonal adjustment"
                    value={unempAdj}
                    onChange={setUnempAdj}
                    options={[
                      { value: "sa", label: "Seasonally Adj." },
                      { value: "nsa", label: "Unadjusted" },
                    ]}
                  />
                ) : (
                  <SegmentedSwitch
                    ariaLabel="Net jobs scale"
                    value={empScale}
                    onChange={setEmpScale}
                    options={[
                      { value: "pct", label: "% YoY" },
                      { value: "abs", label: "Jobs" },
                    ]}
                  />
                )}
              </div>
            </div>

            <SmoothCountyChart
              series={employmentSeries}
              labels={isUnempView ? UNEMPLOYMENT_MONTHS : EMPLOYMENT_MONTHS}
              tooltipLabels={
                isUnempView
                  ? UNEMPLOYMENT_TOOLTIP_MONTHS
                  : EMPLOYMENT_TOOLTIP_MONTHS
              }
              visibleIndices={
                isUnempView
                  ? UNEMPLOYMENT_VISIBLE_MONTH_INDICES
                  : EMPLOYMENT_VISIBLE_MONTH_INDICES
              }
              gapIndex={isUnempView ? UNEMPLOYMENT_GAP_INDEX : null}
              height={235}
              yMinOverride={
                isUnempView
                  ? isUnempSa
                    ? 3.0
                    : 2.5
                  : isJobCountView
                    ? -5000
                    : -0.5
              }
              yMaxOverride={
                isUnempView
                  ? isUnempSa
                    ? 5.0
                    : 5.5
                  : isJobCountView
                    ? 25000
                    : 2.5
              }
              step={isJobCountView ? 5000 : 0.5}
              formatY={(v) =>
                isUnempView
                  ? `${v.toFixed(1)}%`
                  : isJobCountView
                    ? fmtJobAxisK(v)
                    : fmtJobPct(v)
              }
              formatEnd={(v) =>
                isUnempView
                  ? `${v.toFixed(1)}%`
                  : isJobCountView
                    ? fmtJobCount(v)
                    : fmtJobPct(v)
              }
              formatTooltip={(v, raw) =>
                isUnempView
                  ? `${v.toFixed(1)}%`
                  : isJobCountView
                    ? raw !== null && raw !== undefined
                      ? `${fmtJobCount(v)} (${fmtJobPct(raw)})`
                      : fmtJobCount(v)
                    : raw !== null && raw !== undefined
                      ? `${fmtJobPct(v)} (${fmtJobCount(raw)})`
                      : fmtJobPct(v)
              }
              animationKey={`${empView}-${isUnempView ? unempAdj : empScale}`}
              ariaLabel={
                isUnempView
                  ? isUnempSa
                    ? "Monthly seasonally adjusted metro unemployment rate chart across Bay Area areas, November 2024 to October 2026"
                    : "Monthly unadjusted county unemployment rate chart across four Bay Area counties, November 2024 to October 2026"
                  : isJobCountView
                    ? "Monthly nonfarm payroll year-over-year net jobs added chart across Bay Area metro areas, January to October 2026"
                    : "Monthly nonfarm payroll year-over-year growth chart across Bay Area metro areas, January to October 2026"
              }
            />

            <p className="mt-5 text-xs text-gray-400 dark:text-gray-500">
              {isUnempView
                ? isUnempSa
                  ? "LAUS monthly unemployment rate (seasonally adjusted, Nov 2024–Oct 2026; dashed gap marks Oct 2025 when no BLS/EDD print was published). CA EDD / BLS publish seasonally adjusted LAUS by metro area: SF & San Mateo share SF–San Mateo–Redwood City MD; Santa Clara tracks San Jose–Sunnyvale–Santa Clara MSA; Alameda tracks Oakland–Fremont–Berkeley MD."
                  : "LAUS monthly county unemployment rate (not seasonally adjusted, Nov 2024–Oct 2026; dashed gap marks Oct 2025 when no BLS/EDD print was published · Nov county print releases Dec 18). Source: CA EDD / BLS."
                : "CES Total Nonfarm payroll YoY change (not seasonally adjusted, Jan–Oct 2026). SF & San Mateo share SF–San Mateo–Redwood City MD; Alameda tracks Oakland–Fremont–Berkeley MD; Santa Clara tracks San Jose–Sunnyvale–Santa Clara MSA. Source: CA EDD / BLS."}
            </p>
            <div className="mt-5 border-t border-gray-200/70 pt-5 dark:border-gray-800">
              <p className="text-xs font-semibold tracking-[0.12em] text-gray-500 uppercase dark:text-gray-400">
                Key takeaways
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {EMPLOYMENT_TAKEAWAYS.map((item) => (
                  <li key={item.lead}>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {item.lead}
                    </span>{" "}
                    {item.body}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-7 dark:border-gray-800 dark:bg-gray-900/50">
              <div className="flex items-baseline justify-between gap-2 pb-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Top Hiring &amp; Expansions
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Bay Area open roles
                </span>
              </div>
              <ul className="divide-y divide-gray-200/70 dark:divide-gray-800">
                {TOP_HIRING_EMPLOYERS.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <EmployerLogo id={item.logo} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-semibold text-gray-900 dark:text-gray-100">
                            {item.name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {item.county}
                          </span>
                        </div>
                        <p className="truncate text-xs text-gray-600 dark:text-gray-400">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {item.metric}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-7 dark:border-gray-800 dark:bg-gray-900/50">
              <div className="flex items-baseline justify-between gap-2 pb-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Top WARN Layoffs
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Bay Area jobs cut (H2)
                </span>
              </div>
              <ul className="divide-y divide-gray-200/70 dark:divide-gray-800">
                {TOP_WARN_LAYOFFS.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <EmployerLogo id={item.logo} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-semibold text-gray-900 dark:text-gray-100">
                            {item.name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {item.county}
                          </span>
                        </div>
                        <p className="truncate text-xs text-gray-600 dark:text-gray-400">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-rose-700 dark:text-rose-400">
                      {item.metric}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 05 · POLICY & ZONING */}
        <section id="policy" className="scroll-mt-20 space-y-12 py-20 sm:py-28">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                Policy &amp; Zoning
              </h2>
            </div>

            <SegmentedSwitch
              ariaLabel="Policy category"
              value={policyTab}
              onChange={setPolicyTab}
              options={[
                { value: "ballot", label: "Ballot & Laws" },
                { value: "zoning", label: "Zoning & Density" },
              ]}
            />
          </div>

          <div className="divide-y divide-gray-200/80 border-y border-gray-200/80 text-sm dark:divide-gray-800 dark:border-gray-800">
            {policyRows.map((item) => {
              const rowId = item.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
              return (
                <div
                  key={item.name}
                  id={rowId}
                  className="grid scroll-mt-20 grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-8"
                >
                  <div className="sm:col-span-4">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                      {item.name}
                    </h3>
                    {item.status && (
                      <p
                        className={`mt-1 text-xs font-semibold ${toneTextClass(item.tone)}`}
                      >
                        {item.status}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2 sm:col-span-8">
                    {item.summary && (
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {item.summary}
                      </p>
                    )}
                    {item.detail && (
                      <p className="leading-relaxed text-gray-600 dark:text-gray-400">
                        {renderFormattedText(item.detail)}
                      </p>
                    )}
                    {item.points && (
                      <ul
                        className={`space-y-4 text-gray-600 dark:text-gray-400 ${item.summary ? "pt-1" : ""}`}
                      >
                        {item.points.map((pt) => (
                          <li key={pt.label} className="space-y-1">
                            <p className="font-semibold text-gray-900 dark:text-gray-100">
                              {pt.label}
                            </p>
                            <p
                              className={`text-xs font-semibold ${toneTextClass(item.tone)}`}
                            >
                              {pt.date}
                            </p>
                            <p className="leading-relaxed">
                              {renderFormattedText(pt.text)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                    {item.impact && (
                      <p className="mt-2 border-l-2 border-gray-200 pl-3 text-sm leading-relaxed text-gray-700 dark:border-gray-700 dark:text-gray-300">
                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                          Why it matters:{" "}
                        </span>
                        {renderFormattedText(item.impact)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Primary OM Deep Navy Banner */}
          <div className="pt-8">
            <div className="flex flex-col gap-6 rounded-2xl bg-[#0f1f4b] p-8 text-white ring-1 ring-white/10 sm:p-12 md:flex-row md:items-center md:justify-between">
              <div className="max-w-lg space-y-2">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  See how your buildings stack up against your submarket.
                </h2>
                <p className="text-sm text-blue-100/80">
                  Claim your portfolio for live valuations, automated rent
                  comps, and regulatory alerts.
                </p>
              </div>
              <a
                href={`${APP_ORIGIN}/login`}
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-5 py-3 text-xs font-semibold text-[#0f1f4b] transition-colors hover:bg-blue-50 sm:text-sm"
              >
                Claim your portfolio →
              </a>
            </div>
          </div>

          {/* Collapsible Methodology */}
          <div className="pt-6 pb-4">
            <details className="group border-t border-gray-200/80 pt-5 dark:border-gray-800">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 [&::-webkit-details-marker]:hidden">
                <span>Methodology &amp; data sources</span>
                <span className="transition-transform duration-150 group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <div className="mt-4 max-w-2xl space-y-2.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                <p>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Rents:
                  </strong>{" "}
                  Median asking rent (not average) across all bath counts
                  combined (e.g., 2/1 and 2/2 together). County Rent Trends
                  merges unfurnished Crexi and Zillow apartment listings (Nov
                  ’25–Nov ’26) into a single deduplicated pool across 2–4u,
                  5–50u, and 50+ REIT tiers (building unit counts matched via
                  Crexi property records and Zillow building data; pre-Zillow
                  months and the September Zillow collection gap are
                  Crexi-chained using building-level medians and each tier’s
                  median overlap ratio across all pooled months). Weekly
                  inventory, price cuts (≥2% reductions across listings active
                  7+ days), and City Movers cover Zillow REIT &amp; non-REIT
                  apartments (Mar–Nov ’26 for combined/REIT series; Feb–Nov ’26
                  for 2–4u and 5–50u; $500–$25,000/mo; single-family homes and
                  townhomes excluded; September had a collection gap). City
                  Movers requires ≥50 active Nov units and ≥10 matched buildings
                  (≥12 for Oct–Nov), comparing unfurnished units within the same
                  building.
                </p>
                <p>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Sales &amp; Listings:
                  </strong>{" "}
                  Deduplicated county-recorder / Crexi closed comps (TTM Dec
                  2025 – Nov 2026, excluding fractional SF TICs and the Nov 2
                  48-building SF portfolio transfer; Alameda/San Mateo Nov
                  public records remain partial due to recorder lag) paired with
                  live Nov 2026 LoopNet active listings.
                </p>
                <p>
                  <strong className="text-gray-900 dark:text-gray-100">
                    External:
                  </strong>{" "}
                  FRED (Nov 30 closes), Freddie Mac / Fannie Mae / DSCR rate
                  sheets, CA EDD payroll employment &amp; county unemployment
                  (Oct 2026 release), CA EDD WARN Act filings (H2 2026), Cushman
                  &amp; Wakefield, Kidder Mathews, Savills, SPUR, CA HCD, and
                  certified county registrars.
                </p>
              </div>
            </details>
          </div>
        </section>
      </main>
    </div>
  );
}
