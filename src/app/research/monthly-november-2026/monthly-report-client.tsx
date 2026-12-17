"use client";

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { useTheme } from "next-themes";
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
  CONCESSIONS_SERIES,
  COUNTIES,
  ECONOMY_SIGNALS,
  EMPLOYMENT_MONTHS,
  EMPLOYMENT_MSAS,
  EMPLOYMENT_TAKEAWAYS,
  EMPLOYMENT_TOOLTIP_MONTHS,
  EMPLOYMENT_VISIBLE_MONTH_INDICES,
  INVENTORY_SERIES,
  MERGED_RENT_SERIES,
  MONTHS,
  MSA_JOB_GROWTH_COUNT_SERIES,
  MSA_JOB_GROWTH_SERIES,
  POLICY_INTRO,
  RENT_CUTS_SERIES,
  TOOLTIP_MONTHS,
  TOP_OFFICE_LEASES,
  TOP_WARN_LAYOFFS,
  VISIBLE_MONTH_INDICES,
  ZONING_INTRO,
  ZONING_ITEMS,
  type EmployerLogoId,
  type RentUnitTier,
} from "@/lib/research/monthly-november-2026";

const subscribeNoop = () => () => {};

type RentScale = "abs" | "rel";
type SupplyMode = "inv" | "cuts" | "conc";
type EmploymentScale = "pct" | "abs";
type PolicyTab = "ballot" | "zoning";

type LineSeries = {
  key: string;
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
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";
  const plotRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(plotRef, { once: true, amount: 0.25 });
  const { isAnimationActive, animationDuration } = useChartAnimation();
  const clipId = `county-chart-reveal-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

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
      {/* Interactive Legend Chips */}
      <div
        className={`grid gap-3 ${
          series.length === 3
            ? "grid-cols-1 sm:grid-cols-3"
            : "grid-cols-2 sm:grid-cols-4"
        }`}
      >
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

const EMPLOYER_LOGO_SRC: Record<EmployerLogoId, string> = {
  nvidia: "/images/employers/nvidia.svg",
  anthropic: "/images/employers/anthropic.svg",
  openai: "/images/employers/openai.svg",
  amazon: "/images/employers/amazon.svg",
  databricks: "/images/employers/databricks.svg",
  cognition: "/images/employers/cognition.svg",
  replit: "/images/employers/replit.svg",
  skydio: "/images/employers/skydio.png",
  sunday: "/images/employers/sunday.png",
  kaiser: "/images/employers/kaiser.svg",
  meta: "/images/employers/meta.svg",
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

type TakeawayItem = {
  lead: string;
  body: string;
};

const RENT_TREND_TAKEAWAYS: readonly TakeawayItem[] = [
  {
    lead: "SF rents hit a ceiling in Q4.",
    body: "Return-to-office mandates and AI hiring absorbed core submarkets fast, but asking rents stalled once 1BRs crossed $4k/mo. Listings are staying on market for longer and owners are cutting prices to adjust.",
  },
  {
    lead: "Renters priced out of SF are moving to the Peninsula.",
    body: "Priced-out SF commuters kept occupancy high in the Peninsula (San Mateo).",
  },
  {
    lead: "Class A REITs outperformed outside SF.",
    body: "Since March, 50+ unit REIT 1BR rents rose 11% in San Mateo and Alameda vs. 5%–6% for 5–50 unit buildings. SF flipped: mid-market 1BRs jumped 24% while REITs rose 14%.",
  },
  {
    lead: "Within the same county, growth from city to city varies wildly.",
    body: "In Alameda County, for instance, Emeryville is up 17% while Dublin/Pleasanton are up only 2%, and Berkeley is break-even. You can see this in Santa Clara too: Mountain View is up 11% while San Jose only 2%.",
  },
];

const SUPPLY_TAKEAWAYS: readonly TakeawayItem[] = [
  {
    lead: "Vacancies in SF are highest in units with $4k+ rents.",
    body: "Units under $4k are leasing as quickly as the metro area, while $4k+ listings have highest volume of vacancies as landlords test pricing above demand.",
  },
  {
    lead: "Winter pushed price cuts up everywhere.",
    body: "Winter leasing slowdown pushed price cuts to 30% of listings across the East Bay, Peninsula, and South Bay.",
  },
];

function ExpandableTakeaways({
  items,
  className = "",
}: {
  items: readonly TakeawayItem[];
  className?: string;
}) {
  const [openLeads, setOpenLeads] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const prefersReducedMotion = useReducedMotion();

  const toggle = (lead: string) => {
    setOpenLeads((prev) => {
      const next = new Set(prev);
      if (next.has(lead)) next.delete(lead);
      else next.add(lead);
      return next;
    });
  };

  return (
    <div
      className={`border-t border-gray-200/70 pt-5 dark:border-gray-800 ${className}`}
    >
      <p className="text-xs font-semibold tracking-[0.12em] text-gray-500 uppercase dark:text-gray-400">
        Key takeaways
      </p>
      <div className="mt-2 divide-y divide-gray-200/60 dark:divide-gray-800/80">
        {items.map((item) => {
          const isOpen = openLeads.has(item.lead);
          return (
            <div key={item.lead}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(item.lead)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left text-sm font-medium text-gray-900 transition-colors hover:text-blue-900 dark:text-gray-100 dark:hover:text-blue-400"
              >
                <span>{item.lead}</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className={`size-4 shrink-0 text-gray-400 transition-transform duration-200 dark:text-gray-500 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  <path
                    d="M4 6l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { height: 0, opacity: 0 }
                    }
                    animate={{ height: "auto", opacity: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.22,
                      ease: CHART_ANIMATION_BEZIER,
                    }}
                    className="overflow-hidden"
                  >
                    <p className="pb-3.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                      {item.body}
                    </p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExpandableDetail({
  summary,
  children,
}: {
  summary: string;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-start justify-between gap-4 text-left font-semibold text-gray-900 transition-colors hover:text-blue-900 dark:text-gray-100 dark:hover:text-blue-400"
      >
        <span>{summary}</span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={`mt-0.5 size-4 shrink-0 text-gray-400 transition-transform duration-200 dark:text-gray-500 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }
            }
            animate={{ height: "auto", opacity: 1 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: CHART_ANIMATION_BEZIER,
            }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

type BriefItem = (typeof BRIEF_SHIFTS)[number];

/**
 * Scroll-driven Brief spotlight: on md+ screens the section pins while scrolling
 * through a 260vh track and advances one takeaway at a time (01 -> 04) with
 * clickable progress bars. Falls back to one-by-one scroll-reveal cards on
 * narrow screens or when reduced motion is preferred.
 */
function BriefScrollSpotlight({
  items,
  onJump,
}: {
  items: readonly BriefItem[];
  onJump: (href: string) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const idx = Math.min(
      items.length - 1,
      Math.max(0, Math.floor(progress * items.length)),
    );
    setActiveIdx((prev) => (prev === idx ? prev : idx));
  });

  const scrollToStep = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = (index + 0.15) / items.length;
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const active = items[activeIdx] ?? items[0];

  return (
    <section
      id="brief"
      className="scroll-mt-20 border-b border-gray-200/80 dark:border-gray-800"
    >
      {/* Desktop: sticky one-at-a-time scroll stage */}
      {!prefersReducedMotion ? (
        <div ref={trackRef} className="relative hidden md:block md:h-[260vh]">
          <div className="sticky top-0 flex h-screen flex-col justify-center py-16">
            <div className="flex items-center justify-between gap-6">
              <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                Brief
              </h2>
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium tabular-nums text-gray-500 dark:text-gray-400">
                  {String(activeIdx + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <div
                  className="flex items-center gap-1.5"
                  role="tablist"
                  aria-label="Brief highlights"
                >
                  {items.map((item, i) => {
                    const isCurrent = i === activeIdx;
                    return (
                      <button
                        key={item.title}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`Jump to brief ${i + 1}: ${item.title}`}
                        onClick={() => scrollToStep(i)}
                        className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                          isCurrent
                            ? "w-8 bg-blue-900 dark:bg-blue-400"
                            : "w-2.5 bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-10 min-h-[210px] border-t border-gray-200/80 pt-10 dark:border-gray-800">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.title}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{
                    duration: 0.28,
                    ease: CHART_ANIMATION_BEZIER,
                  }}
                  className="grid grid-cols-12 items-start gap-8"
                >
                  <div className="col-span-5">
                    <h3 className="text-2xl leading-snug font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                      {active.title}
                    </h3>
                    <a
                      href={active.href}
                      onClick={() => onJump(active.href)}
                      className="mt-3 inline-block text-xs font-medium text-blue-900 transition-colors hover:underline dark:text-blue-400"
                    >
                      {active.linkLabel}
                    </a>
                  </div>
                  <p className="col-span-7 whitespace-pre-line text-base leading-relaxed text-gray-600 dark:text-gray-300">
                    {renderFormattedText(active.body)}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
              <span>
                {activeIdx < items.length - 1
                  ? "Scroll to continue ↓"
                  : "Continue to full report ↓"}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={activeIdx === 0}
                  onClick={() => scrollToStep(activeIdx - 1)}
                  className="cursor-pointer transition-colors hover:text-gray-700 disabled:cursor-default disabled:opacity-30 dark:hover:text-gray-300"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  disabled={activeIdx === items.length - 1}
                  onClick={() => scrollToStep(activeIdx + 1)}
                  className="cursor-pointer transition-colors hover:text-gray-700 disabled:cursor-default disabled:opacity-30 dark:hover:text-gray-300"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile & reduced-motion: one-by-one reveal as each item enters view */}
      <div
        className={`py-20 sm:py-28 ${!prefersReducedMotion ? "md:hidden" : ""}`}
      >
        <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
          Brief
        </h2>
        <div className="mt-10 divide-y divide-gray-200/80 dark:divide-gray-800">
          {items.map((item) => (
            <motion.div
              key={item.title}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.35, ease: CHART_ANIMATION_BEZIER }}
              className="grid grid-cols-1 gap-1.5 py-7 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-baseline sm:gap-8"
            >
              <div className="sm:col-span-5">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {item.title}
                </h3>
                <a
                  href={item.href}
                  onClick={() => onJump(item.href)}
                  className="mt-1 inline-block text-xs font-medium text-blue-900 transition-colors hover:underline dark:text-blue-400"
                >
                  {item.linkLabel}
                </a>
              </div>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-gray-600 sm:col-span-7 dark:text-gray-400">
                {renderFormattedText(item.body)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MonthlyReportClient() {
  const [bed, setBed] = useState<1 | 2>(1);
  const [rentTier, setRentTier] = useState<RentUnitTier>("5_50");
  const [rentScale, setRentScale] = useState<RentScale>("rel");
  const [supplyMode, setSupplyMode] = useState<SupplyMode>("inv");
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
  const fmtRent = (v: number) =>
    `$${(Math.round(v / 100) * 100).toLocaleString()}`;

  const rentSeries: LineSeries[] = COUNTIES.map((c) => {
    const raw = MERGED_RENT_SERIES[rentTier][bed][c.key];
    if (!isRelativeRent) {
      return { ...c, values: raw };
    }
    const base = raw.find((v) => v !== null) ?? null;
    return {
      ...c,
      values: raw.map((v) =>
        v === null || !base ? null : ((v - base) / base) * 100,
      ),
      rawValues: raw,
    };
  });

  const relRentVals = isRelativeRent
    ? rentSeries.flatMap((s) => s.values.filter((v): v is number => v !== null))
    : [];
  const relMinRaw = relRentVals.length > 0 ? Math.min(0, ...relRentVals) : 0;
  const relMaxRaw = relRentVals.length > 0 ? Math.max(10, ...relRentVals) : 30;
  const relYMin = relMinRaw < 0 ? Math.floor(relMinRaw / 5) * 5 : 0;
  const relYMax = Math.ceil((relMaxRaw + 2) / 5) * 5;

  const supplySeries: LineSeries[] = COUNTIES.map((c) => ({
    ...c,
    values:
      supplyMode === "inv"
        ? INVENTORY_SERIES[bed][c.key]
        : supplyMode === "cuts"
          ? RENT_CUTS_SERIES[c.key]
          : CONCESSIONS_SERIES[bed][c.key],
  }));

  const isJobCountView = empScale === "abs";
  const fmtJobPct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
  const fmtJobCount = (v: number) =>
    `${v > 0 ? "+" : ""}${Math.round(v).toLocaleString()}`;
  const fmtJobAxisK = (v: number) =>
    v === 0 ? "0" : `${v > 0 ? "+" : ""}${Math.round(v / 1000)}K`;
  const employmentSeries: LineSeries[] = EMPLOYMENT_MSAS.map((m) => ({
    ...m,
    values: isJobCountView
      ? MSA_JOB_GROWTH_COUNT_SERIES[m.key]
      : MSA_JOB_GROWTH_SERIES[m.key],
    rawValues: isJobCountView
      ? MSA_JOB_GROWTH_SERIES[m.key]
      : MSA_JOB_GROWTH_COUNT_SERIES[m.key],
  }));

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
        <BriefScrollSpotlight
          items={BRIEF_SHIFTS}
          onJump={(href) => {
            if (href === "#supply") setSupplyMode("inv");
            if (href === "#policy" || href === "#redwood-city-measure-e") {
              setPolicyTab("ballot");
            }
          }}
        />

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
                  ? "County Rent Trends (YTD)"
                  : "County Median Asking Rent"}
              </h3>
              <div className="flex flex-wrap gap-2">
                <SegmentedSwitch
                  ariaLabel="Building size"
                  value={rentTier}
                  onChange={setRentTier}
                  options={[
                    { value: "2_4", label: "2–4" },
                    { value: "5_50", label: "5–50" },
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
              labels={MONTHS}
              tooltipLabels={TOOLTIP_MONTHS}
              visibleIndices={VISIBLE_MONTH_INDICES}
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
              animationKey={`${rentTier}-${bed}-${rentScale}`}
              ariaLabel={`Median asking rent by county for ${bedLabel} apartments`}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {rentTier === "2_4"
                ? "Median asking rent · all bath counts · 2–4 unit apartments · unfurnished · Feb–Nov ’26."
                : rentTier === "5_50"
                  ? "Median asking rent · all bath counts · 5–50 unit apartments · unfurnished · Feb–Nov ’26."
                  : "Median asking rent · all bath counts · 50+ unit (REIT) apartments · unfurnished · Mar–Nov ’26."}
            </p>
            <ExpandableTakeaways items={RENT_TREND_TAKEAWAYS} />
          </div>

          {/* Visual 2: Supply / Cuts / Concessions */}
          <div
            id="supply"
            className="scroll-mt-20 space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {supplyMode === "inv"
                  ? "County Weekly Inventory"
                  : supplyMode === "cuts"
                    ? "County Price Cuts"
                    : "Listings Offering Concessions"}
              </h3>
              <div className="flex flex-wrap gap-2">
                <SegmentedSwitch
                  ariaLabel="Supply metric"
                  value={supplyMode}
                  onChange={setSupplyMode}
                  options={[
                    { value: "inv", label: "Available Units" },
                    { value: "cuts", label: "Price Cuts" },
                    { value: "conc", label: "Concessions" },
                  ]}
                />
              </div>
            </div>
            <SmoothCountyChart
              series={supplySeries}
              height={225}
              yMinOverride={0}
              yMaxOverride={
                supplyMode === "cuts"
                  ? 50
                  : supplyMode === "conc"
                    ? 10
                    : undefined
              }
              step={
                supplyMode === "inv" ? 500 : supplyMode === "cuts" ? 10 : 2
              }
              showDelta={supplyMode === "inv"}
              formatY={(v) =>
                supplyMode === "inv"
                  ? `${Math.round(v).toLocaleString()}`
                  : `${Math.round(v)}%`
              }
              formatEnd={(v) =>
                supplyMode === "inv"
                  ? `${Math.round(v).toLocaleString()}/wk`
                  : `${v.toFixed(1)}%`
              }
              formatTooltip={(v) =>
                supplyMode === "inv"
                  ? `${Math.round(v).toLocaleString()}/wk`
                  : `${v.toFixed(1)}%`
              }
              animationKey={`${supplyMode}-${supplyMode === "cuts" ? "all" : bed}`}
              ariaLabel="County rental supply and pricing stress"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {supplyMode === "inv"
                ? "All apartment listings (REIT & non-REIT) · Mar–Nov ’26 (complete weekly snapshots)."
                : supplyMode === "conc"
                  ? "Share of apartment listings with descriptions offering an active move-in concession (free rent, rent credit, fee waiver, or reduced deposit), by bedroom count · Feb–Nov ’26."
                  : "Share of all apartment listings (REIT & non-REIT) active 7+ days that cut asking rent by ≥2% during the month (excludes <2% algorithmic tweaks; Aug & Oct reflect non-REIT listings active 7+ days)."}
            </p>
            <ExpandableTakeaways items={SUPPLY_TAKEAWAYS} />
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
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    {row.subtitle}
                  </p>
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
                <div className="text-sm sm:col-span-6">
                  <ExpandableDetail summary={row.summary}>
                    <p className="pt-2 leading-relaxed text-gray-600 dark:text-gray-400">
                      {renderFormattedText(row.detail)}
                    </p>
                  </ExpandableDetail>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-10 dark:border-gray-800 dark:bg-gray-900/50">
            <div className="flex flex-col gap-5 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {isJobCountView
                  ? "MSA Net Jobs Added (YoY)"
                  : "MSA Net Jobs Growth (YoY)"}
              </h3>
              <div className="flex flex-wrap gap-2">
                <SegmentedSwitch
                  ariaLabel="Net jobs scale"
                  value={empScale}
                  onChange={setEmpScale}
                  options={[
                    { value: "pct", label: "% YoY" },
                    { value: "abs", label: "Jobs" },
                  ]}
                />
              </div>
            </div>

            <SmoothCountyChart
              series={employmentSeries}
              labels={EMPLOYMENT_MONTHS}
              tooltipLabels={EMPLOYMENT_TOOLTIP_MONTHS}
              visibleIndices={EMPLOYMENT_VISIBLE_MONTH_INDICES}
              gapIndex={null}
              height={235}
              yMinOverride={isJobCountView ? -5000 : -0.5}
              yMaxOverride={isJobCountView ? 25000 : 2.5}
              step={isJobCountView ? 5000 : 0.5}
              formatY={(v) => (isJobCountView ? fmtJobAxisK(v) : fmtJobPct(v))}
              formatEnd={(v) =>
                isJobCountView ? fmtJobCount(v) : fmtJobPct(v)
              }
              formatTooltip={(v, raw) =>
                isJobCountView
                  ? raw !== null && raw !== undefined
                    ? `${fmtJobCount(v)} (${fmtJobPct(raw)})`
                    : fmtJobCount(v)
                  : raw !== null && raw !== undefined
                    ? `${fmtJobPct(v)} (${fmtJobCount(raw)})`
                    : fmtJobPct(v)
              }
              animationKey={`jobs-${empScale}`}
              ariaLabel={
                isJobCountView
                  ? "Monthly nonfarm payroll year-over-year net jobs added chart across three Bay Area metro areas, January to October 2026"
                  : "Monthly nonfarm payroll year-over-year growth chart across three Bay Area metro areas, January to October 2026"
              }
            />

            <p className="mt-5 text-xs text-gray-400 dark:text-gray-500">
              CES Total Nonfarm payroll YoY change across the three Bay Area
              metro areas (not seasonally adjusted, Jan–Oct 2026): SF–San
              Mateo–Redwood City MD, San Jose–Sunnyvale–Santa Clara MSA, and
              Oakland–Fremont–Berkeley MD. Source: CA EDD / BLS.
            </p>
            <ExpandableTakeaways
              items={EMPLOYMENT_TAKEAWAYS}
              className="mt-5"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-7 dark:border-gray-800 dark:bg-gray-900/50">
              <div>
                <div className="flex items-baseline justify-between gap-2 pb-4">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Top Expansions
                  </h3>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Net-new sq ft
                  </span>
                </div>
                <ul className="divide-y divide-gray-200/70 dark:divide-gray-800">
                  {TOP_OFFICE_LEASES.map((item) => (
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
                          <p className="mt-0.5 text-sm leading-snug text-gray-600 dark:text-gray-300">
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
              <p className="mt-4 border-t border-gray-200/70 pt-3 text-xs text-gray-400 dark:border-gray-800 dark:text-gray-500">
                2026 YTD (Jan–Nov) · Source: Cushman &amp; Wakefield, Savills
                &amp; Kidder Mathews.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-7 dark:border-gray-800 dark:bg-gray-900/50">
              <div>
                <div className="flex items-baseline justify-between gap-2 pb-4">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Top Layoffs
                  </h3>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Job cuts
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
                          <p className="mt-0.5 text-sm leading-snug text-gray-600 dark:text-gray-300">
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
              <p className="mt-4 border-t border-gray-200/70 pt-3 text-xs text-gray-400 dark:border-gray-800 dark:text-gray-500">
                2026 YTD (Jan–Nov) · Source: CA EDD WARN Act filings.
              </p>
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
                { value: "ballot", label: "Policy" },
                { value: "zoning", label: "Zoning" },
              ]}
            />
          </div>

          <p className="-mt-6 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {policyTab === "ballot" ? POLICY_INTRO : ZONING_INTRO}
          </p>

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
                  <div className="sm:col-span-8">
                    <ExpandableDetail
                      summary={
                        item.summary ??
                        "New 2027 rules tighten eviction notices, edited ad disclosures, pet policies, and emergency rent caps."
                      }
                    >
                      <div className="space-y-3 pt-2.5">
                        {item.detail && (
                          <p className="leading-relaxed text-gray-600 dark:text-gray-400">
                            {renderFormattedText(item.detail)}
                          </p>
                        )}
                        {item.points && (
                          <ul className="space-y-4 text-gray-600 dark:text-gray-400">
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
                          <p className="border-l-2 border-gray-200 pl-3 text-sm leading-relaxed text-gray-700 dark:border-gray-700 dark:text-gray-300">
                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                              Why it matters:{" "}
                            </span>
                            {renderFormattedText(item.impact)}
                          </p>
                        )}
                      </div>
                    </ExpandableDetail>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Primary OM Deep Navy Banner */}
          <div className="pt-8">
            <div className="flex flex-col gap-6 rounded-2xl bg-[#0f1f4b] p-8 text-white ring-1 ring-white/10 sm:p-12 md:flex-row md:items-center md:justify-between">
              <div className="max-w-lg">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  See how your buildings stack up against your submarket.
                </h2>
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
                  tracks unfurnished apartment listings in OpenMidmarket’s
                  deduplicated Bay Area rental dataset across 2–4, 5–50 (Feb–Nov
                  ’26), and 50+ REIT (Mar–Nov ’26) building tiers (September
                  filled in from secondary listing records). Weekly inventory,
                  price cuts (≥2% reductions across listings active 7+ days),
                  and same-building city comparisons cover REIT &amp; non-REIT
                  apartments (Mar–Nov ’26; $500–$25,000/mo; single-family homes
                  and townhomes excluded; September had a collection gap).
                  Same-building city comparisons require ≥50 active Nov units
                  and ≥10 matched buildings, comparing unfurnished units within
                  the same building.
                </p>
                <p>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Public Records &amp; Listings:
                  </strong>{" "}
                  Deduplicated county-recorder property records (TTM Dec 2025 –
                  Nov 2026) paired with live Nov 2026 Bay Area multifamily
                  listings.
                </p>
                <p>
                  <strong className="text-gray-900 dark:text-gray-100">
                    External:
                  </strong>{" "}
                  FRED (Nov 30 closes), Freddie Mac / Fannie Mae / DSCR rate
                  sheets, CA EDD payroll employment &amp; county unemployment
                  (Oct 2026 release), CA EDD WARN Act filings (Jan–Nov 2026),
                  Newmark, Cushman &amp; Wakefield, Kidder Mathews, Savills,
                  SPUR, CA HCD, and certified county registrars. Top Expansions
                  tracks signed Bay Area office leases and expansion deltas
                  (Jan–Nov 2026), excluding straight renewals,
                  sublease-to-direct conversions, municipal consolidations, and
                  unbuilt owner-user projects. Top Layoffs aggregates California
                  WARN Act notices filed Jan–Nov 2026 across San Francisco, San
                  Mateo, Santa Clara, and Alameda counties.
                </p>
              </div>
            </details>
          </div>
        </section>
      </main>
    </div>
  );
}
