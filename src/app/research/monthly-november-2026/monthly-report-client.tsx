"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { MarketBreadcrumbs } from "@/app/markets/market-page-shell";
import { APP_ORIGIN } from "@/lib/app-origin";
import { RESEARCH_HUB_PATH } from "@/lib/research/bay-area-report";
import {
    BALLOT_ITEMS,
    BRIEF_SHIFTS,
    CAP_COMPARE,
    CITY_MOVERS,
    COUNTIES,
    CREXI_MONTHS,
    CREXI_RENT_SERIES,
    CREXI_TOOLTIP_MONTHS,
    CREXI_VISIBLE_MONTH_INDICES,
    CREXI_VOLUME_SERIES,
    ECONOMY_SIGNALS,
    INVENTORY_SERIES,
    LOAN_TERMS,
    MONTHS,
    NON_REIT_INVENTORY_SERIES,
    RENT_CUTS_SERIES,
    RENT_SERIES,
    SALES_ACTIVE,
    SALES_CLOSED,
    TOOLTIP_MONTHS,
    TOP_HIRING_EMPLOYERS,
    TOP_WARN_LAYOFFS,
    VISIBLE_MONTH_INDICES,
    ZONING_ITEMS,
    type AssetTier,
    type CapPeriod,
    type CountyKey,
    type EmployerLogoId,
    type MoverWindow,
    type RentUnitTier,
} from "@/lib/research/monthly-november-2026";

type RentSource = "crexi" | "zillow";
type RentScale = "abs" | "rel";
type SupplyMode = "inv" | "cuts";
type SalesView = "closed" | "active";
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
                <strong key={idx} className="font-semibold text-gray-900 dark:text-gray-100">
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

function toneTextClass(tone: "accent" | "success" | "warning" | "error"): string {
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
    ariaLabel: string;
}) {
    const [selectedKey, setSelectedKey] = useState<CountyKey | null>(null);
    const [hoverKey, setHoverKey] = useState<CountyKey | null>(null);
    const [hoverIdx, setHoverIdx] = useState<number | null>(null);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const sync = () => setIsDark(document.documentElement.classList.contains("dark"));
        sync();
        const observer = new MutationObserver(sync);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }, []);

    const isolatedKey = hoverKey ?? selectedKey;
    const hasVolumeCapability = series.some((s) => s.volumeValues && s.volumeValues.some((v) => v !== null && v !== undefined));
    const activeVolSeries = isolatedKey
        ? series.find((s) => s.key === isolatedKey && s.volumeValues && s.volumeValues.some((v) => v !== null && v !== undefined))
        : undefined;
    const activeVolValues = activeVolSeries?.volumeValues ?? null;
    const volNums = activeVolValues ? activeVolValues.filter((v): v is number => v !== null && v !== undefined) : [];
    const volMaxRaw = volNums.length > 0 ? Math.max(...volNums, 1) : 1;
    const volStep = volMaxRaw > 800 ? 500 : volMaxRaw > 300 ? 200 : volMaxRaw > 120 ? 100 : volMaxRaw > 40 ? 50 : 10;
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
    const yMin = yMinOverride !== undefined ? yMinOverride : Math.floor((Math.min(...allVals) * 0.9) / step) * step;
    const yMax = yMaxOverride !== undefined ? yMaxOverride : Math.ceil((Math.max(...allVals) * 1.06) / step) * step;

    const xp = (i: number) => pad.l + (i / (labels.length - 1)) * pW;
    const yp = (v: number) => pad.t + pH - ((v - yMin) / (yMax - yMin)) * pH;
    const stepX = pW / (labels.length - 1);
    const barW = Math.min(26, stepX * 0.56);

    const safeHoverIdx = hoverIdx !== null && hoverIdx < labels.length ? hoverIdx : null;
    const activeHoverRows =
        safeHoverIdx !== null
            ? series
                  .filter((s) => s.values[safeHoverIdx] !== null && s.values[safeHoverIdx] !== undefined)
                  .sort((a, b) => (b.values[safeHoverIdx] ?? 0) - (a.values[safeHoverIdx] ?? 0))
            : [];

    return (
        <div className="space-y-6">
            {/* Interactive 4-County Legend Chips */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {series.map((s) => {
                    const color = isDark ? s.darkColor : s.lightColor;
                    const latest = s.values[s.values.length - 1];
                    const latestRaw = s.rawValues ? s.rawValues[s.rawValues.length - 1] : null;
                    const dimmed = isolatedKey !== null && isolatedKey !== s.key;
                    const isSelected = selectedKey === s.key;
                    return (
                        <button
                            key={s.key}
                            type="button"
                            aria-pressed={isSelected}
                            onMouseEnter={() => setHoverKey(s.key)}
                            onMouseLeave={() => setHoverKey(null)}
                            onClick={() => setSelectedKey((cur) => (cur === s.key ? null : s.key))}
                            className={`cursor-pointer rounded-xl border bg-gray-50/70 px-3.5 py-2.5 text-left transition-opacity dark:bg-gray-900/60 ${
                                isSelected ? "border-gray-400 dark:border-gray-600" : "border-gray-200/80 dark:border-gray-800"
                            } ${dimmed ? "opacity-45" : "opacity-100"}`}
                        >
                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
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
            <div className="relative">
                <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={ariaLabel}>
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
                                <text x={pad.l - 12} y={y + 4} textAnchor="end" fontSize={12} className="fill-gray-500 dark:fill-gray-400">
                                    {formatY(v)}
                                </text>
                                {activeVolValues ? (
                                    <text x={W - pad.r + 8} y={y + 4} textAnchor="start" fontSize={11} className="fill-gray-400 dark:fill-gray-500">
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
                            <text key={`${m}-${i}`} x={xp(i)} y={H - 6} textAnchor="middle" fontSize={12} className="fill-gray-500 dark:fill-gray-400">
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
                            <g key={s.key} style={{ opacity: dimmed ? 0.14 : 1, transition: "opacity 180ms ease" }}>
                                {pre.length > 1 ? (
                                    <path d={smoothPath(pre)} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
                                ) : null}
                                {post.length > 1 ? (
                                    <path d={smoothPath(post)} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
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
                                {safeHoverIdx !== null && s.values[safeHoverIdx] !== null && s.values[safeHoverIdx] !== undefined ? (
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

                    {labels.map((m, i) => {
                        if (!series.some((s) => s.values[i] !== null && s.values[i] !== undefined)) return null;
                        const bx = i === 0 ? pad.l : xp(i) - stepX / 2;
                        const bw = i === 0 || i === labels.length - 1 ? stepX / 2 + 8 : stepX;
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
                            safeHoverIdx >= Math.floor(labels.length / 2) ? "left-14" : "right-4"
                        }`}
                    >
                        <div className="mb-1.5 border-b border-gray-200/80 pb-1 font-semibold text-gray-900 dark:border-gray-800 dark:text-gray-100">
                            {tooltipLabels[safeHoverIdx] ?? labels[safeHoverIdx]}
                        </div>
                        <div className="space-y-1 tabular-nums">
                            {activeHoverRows.map((s) => (
                                <div key={s.key} className="flex items-center justify-between gap-4">
                                    <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                                        <span className="size-2 rounded-full" style={{ backgroundColor: isDark ? s.darkColor : s.lightColor }} />
                                        {s.name}
                                    </span>
                                    <strong className="font-semibold text-gray-900 dark:text-gray-100">
                                        {formatTooltip(s.values[safeHoverIdx] as number, s.rawValues ? s.rawValues[safeHoverIdx] : null)}
                                    </strong>
                                </div>
                            ))}
                            {activeVolSeries && activeVolValues?.[safeHoverIdx] !== null && activeVolValues?.[safeHoverIdx] !== undefined ? (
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

function EmployerLogo({ id }: { id: EmployerLogoId }) {
    const cls = "flex size-9 shrink-0 items-center justify-center rounded-xl border border-gray-200/80 bg-gray-50/80 dark:border-gray-700/80 dark:bg-gray-800/80";
    switch (id) {
        case "nvidia":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <rect x="2" y="4" width="20" height="16" rx="3" fill="#76B900" />
                        <path d="M11 8.2c-2.9.2-5 2-5 4.2 0 1.9 1.6 3.5 4.1 3.7 1.6.1 3.1-.5 4.2-1.5l-1.2-1c-.7.6-1.7 1-2.7.9-1.5-.1-2.5-1-2.5-2.1 0-1.3 1.3-2.3 3.1-2.4 1.2-.1 2.2.4 2.7 1.1l1.4-1C14.1 8.8 12.6 8.1 11 8.2zm2.2 2.4c-1.1 0-2 .7-2 1.7s.9 1.7 2 1.7c.9 0 1.7-.5 1.9-1.2l-1.8-.3v-1.9z" fill="#fff" />
                    </svg>
                </span>
            );
        case "anthropic":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5 text-gray-900 dark:text-gray-100" fill="currentColor">
                        <path d="M13.9 5h2.4l4.7 14h-2.5l-1-3.1h-4.9l-1 3.1H9.2L13.9 5zm-.7 8.7h3.6l-1.8-5.6-1.8 5.6zM7.6 5h2.2L5.1 19H2.8L7.6 5z" />
                    </svg>
                </span>
            );
        case "openai":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5 text-gray-900 dark:text-gray-100" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M12 3.8a4.2 4.2 0 0 1 3.9 2.7l3.2 1.8a4.2 4.2 0 0 1 1.6 5.7l-.9 1.5a4.2 4.2 0 0 1-1.9 5.5l-1.6.7a4.2 4.2 0 0 1-5.8-1.4L7.3 18.5a4.2 4.2 0 0 1-1.6-5.7l.9-1.5A4.2 4.2 0 0 1 8.5 5.8L10.1 5a4.2 4.2 0 0 1 1.9-1.2z" />
                        <polygon points="12,8.8 14.8,10.4 14.8,13.6 12,15.2 9.2,13.6 9.2,10.4" strokeWidth="1.4" />
                    </svg>
                </span>
            );
        case "databricks":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none">
                        <path d="M4 8.5 12 4l8 4.5-8 4.5-8-4.5z" fill="#FF3621" />
                        <path d="M4 12.2 12 16.7l8-4.5v2.1L12 18.8 4 14.3v-2.1z" fill="#FF3621" />
                        <path d="M4 15.8 12 20.3l8-4.5v2.1L12 22.4 4 17.9v-2.1z" fill="#FF3621" opacity=".8" />
                    </svg>
                </span>
            );
        case "replit":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <rect x="4" y="4" width="7.5" height="5.5" rx="1.2" fill="#F26207" />
                        <rect x="11.5" y="9.5" width="7.5" height="5" rx="1.2" fill="#F26207" />
                        <rect x="4" y="14.5" width="7.5" height="5.5" rx="1.2" fill="#F26207" />
                    </svg>
                </span>
            );
        case "skydio":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none">
                        <path d="M4 15.5 12 6l8 9.5-3.2 2-4.8-5.7-4.8 5.7-3.2-2z" fill="#0284c7" />
                        <circle cx="12" cy="16.5" r="2" fill="#0284c7" />
                    </svg>
                </span>
            );
        case "sunday":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none">
                        <circle cx="12" cy="12" r="7.5" fill="#d97706" opacity=".18" />
                        <path d="M6.5 14.5a5.5 5.5 0 0 1 11 0" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
                        <line x1="5" y1="16.5" x2="19" y2="16.5" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </span>
            );
        case "kaiser":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none">
                        <circle cx="12" cy="7.2" r="2" fill="#006BA6" />
                        <path d="M12 10.2v8.8M7 12.5l5 3 5-3M8.2 18.5l3.8-3 3.8 3" stroke="#006BA6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            );
        case "oracle":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none">
                        <rect x="3" y="7.5" width="18" height="9" rx="4.5" stroke="#C74634" strokeWidth="3" />
                    </svg>
                </span>
            );
        case "uber":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <rect x="3" y="3" width="18" height="18" rx="4" fill="#111827" />
                        <path d="M8.5 7.8v5.1a3.5 3.5 0 0 0 7 0V7.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                </span>
            );
        case "visa":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <path d="M4.2 7.5h3.1l2.7 9 2.7-9h3L11.5 18H8.6L4.2 7.5z" fill="#1A1F71" className="dark:fill-blue-400" />
                        <rect x="4" y="5.2" width="16" height="1.6" rx=".8" fill="#F7B600" />
                    </svg>
                </span>
            );
        case "wisk":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none">
                        <path d="M3.5 8.5 7.8 17l4.2-6.5L16.2 17l4.3-8.5" stroke="#0d9488" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            );
        case "jabil":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="#003865" />
                        <path d="M13.8 7v6.6a2.6 2.6 0 0 1-5.2 0" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
                    </svg>
                </span>
            );
        case "aeg":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="#1e293b" />
                        <text x="12" y="15" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" fontFamily="ui-sans-serif, system-ui, sans-serif">
                            AEG
                        </text>
                    </svg>
                </span>
            );
        case "covenant":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <path d="M12 3.5 19 6.5v5.6c0 4.3-3 7.7-7 8.9-4-1.2-7-4.6-7-8.9V6.5l7-3z" fill="#334155" />
                        <path d="M14.5 9.8a3.2 3.2 0 1 0 0 4.4" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
                    </svg>
                </span>
            );
        case "leemah":
            return (
                <span className={cls} aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-5">
                        <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="#475569" />
                        <path d="M8 8v8h4.5M14 8v8M14 12h2.8" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            );
    }
}

export function MonthlyReportClient() {
    const [bed, setBed] = useState<1 | 2>(1);
    const [rentSource, setRentSource] = useState<RentSource>("crexi");
    const [rentTier, setRentTier] = useState<RentUnitTier>("5_50");
    const [rentScale, setRentScale] = useState<RentScale>("rel");
    const [supplyMode, setSupplyMode] = useState<SupplyMode>("inv");
    const [supplyScale, setSupplyScale] = useState<RentScale>("abs");
    const [moverWindow, setMoverWindow] = useState<MoverWindow>("ytd");
    const [tier, setTier] = useState<AssetTier>("5-50");
    const [salesView, setSalesView] = useState<SalesView>("closed");
    const [capPeriod, setCapPeriod] = useState<CapPeriod>("ttm");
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
    const isCrexiRent = rentSource === "crexi";
    const isRelativeRent = rentScale === "rel";
    const fmtRel = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
    const fmtRelAxis = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v)}%`;
    const fmtPp = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)} pp`;
    const fmtPpAxis = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v)} pp`;
    const fmtRent = (v: number) => `$${(Math.round(v / 100) * 100).toLocaleString()}`;

    const rentSeries: LineSeries[] = COUNTIES.map((c) => {
        const raw = isCrexiRent ? CREXI_RENT_SERIES[rentTier][bed][c.key] : RENT_SERIES[bed][c.key];
        const volumeValues = isCrexiRent ? CREXI_VOLUME_SERIES[rentTier][bed][c.key] : NON_REIT_INVENTORY_SERIES[bed][c.key];
        if (!isRelativeRent) {
            return { ...c, values: raw, volumeValues };
        }
        const base = raw.find((v) => v !== null) ?? null;
        return {
            ...c,
            values: raw.map((v) => (v === null || !base ? null : ((v - base) / base) * 100)),
            rawValues: raw,
            volumeValues,
        };
    });

    const relRentVals = isRelativeRent ? rentSeries.flatMap((s) => s.values.filter((v): v is number => v !== null)) : [];
    const relMinRaw = relRentVals.length > 0 ? Math.min(0, ...relRentVals) : 0;
    const relMaxRaw = relRentVals.length > 0 ? Math.max(10, ...relRentVals) : 30;
    const relYMin = relMinRaw < 0 ? Math.floor(relMinRaw / 5) * 5 : 0;
    const relYMax = Math.ceil((relMaxRaw + 2) / 5) * 5;

    const isRelativeSupply = supplyScale === "rel";
    const supplySeries: LineSeries[] = COUNTIES.map((c) => {
        const raw = supplyMode === "inv" ? INVENTORY_SERIES[bed][c.key] : RENT_CUTS_SERIES[c.key];
        if (!isRelativeSupply) {
            return { ...c, values: raw };
        }
        const base = raw.find((v) => v !== null) ?? null;
        if (supplyMode === "inv") {
            return {
                ...c,
                values: raw.map((v) => (v === null || !base ? null : ((v - base) / base) * 100)),
                rawValues: raw,
            };
        }
        return {
            ...c,
            values: raw.map((v) => (v === null || base === null ? null : v - base)),
            rawValues: raw,
        };
    });

    const relSupplyVals = isRelativeSupply ? supplySeries.flatMap((s) => s.values.filter((v): v is number => v !== null)) : [];
    const relSupplyStep = supplyMode === "inv" ? 10 : 5;
    const relSupplyMin =
        relSupplyVals.length > 0 ? Math.floor((Math.min(0, ...relSupplyVals) - 2) / relSupplyStep) * relSupplyStep : -10;
    const relSupplyMax =
        relSupplyVals.length > 0 ? Math.ceil((Math.max(5, ...relSupplyVals) + 2) / relSupplyStep) * relSupplyStep : 10;

    const movers = CITY_MOVERS[moverWindow][bed];
    const maxMoverAbs = Math.max(
        ...movers.rising.map((m) => Math.abs(m.change)),
        ...movers.lagging.map((m) => Math.abs(m.change)),
        moverWindow === "ytd" ? 20 : 7,
    );

    const capItems = CAP_COMPARE[capPeriod];
    const capMin = 3.0;
    const capMax = 8.5;
    const capW = 720;
    const capH = 195;
    const capPad = { t: 24, r: 118, b: 28, l: 112 };
    const capPlotW = capW - capPad.l - capPad.r;
    const capPlotH = capH - capPad.t - capPad.b;
    const capX = (v: number) => capPad.l + ((v - capMin) / (capMax - capMin)) * capPlotW;

    const loanData = LOAN_TERMS[tier];
    const policyRows = policyTab === "ballot" ? BALLOT_ITEMS : ZONING_ITEMS;
    const is24 = tier === "2-4";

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
                    <MarketBreadcrumbs items={[{ label: "Research", href: RESEARCH_HUB_PATH }, { label: "November Report" }]} />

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
                        <a href="#brief" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            Brief
                        </a>
                        <a href="#rents" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            Rents
                        </a>
                        <a href="#sales" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            Sales &amp; Debt
                        </a>
                        <a href="#economy" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            Employment
                        </a>
                        <a href="#policy" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            Policy &amp; Zoning
                        </a>
                    </nav>
                </div>
            </section>

            {/* Main Editorial Flow */}
            <main className="mx-auto max-w-4xl px-6 sm:px-10">
                {/* 01 · EXECUTIVE SUMMARY */}
                <section id="brief" className="scroll-mt-20 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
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
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{item.title}</h3>
                                    <a
                                        href={item.href}
                                        onClick={() => {
                                            if (item.href === "#supply") setSupplyMode("inv");
                                            if (item.href === "#policy" || item.href === "#redwood-city-measure-e") {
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
                <section id="rents" className="scroll-mt-20 space-y-16 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                            Rents
                        </h2>
                    </div>

                    {/* Visual 1: County Rent Curve */}
                    <div className="space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {isRelativeRent ? "County Rent Trends (YoY)" : "Median Asking Rent"}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <SegmentedSwitch
                                    ariaLabel="Rent data source"
                                    value={rentSource}
                                    onChange={setRentSource}
                                    options={[
                                        { value: "crexi", label: "Crexi" },
                                        { value: "zillow", label: "Zillow" },
                                    ]}
                                />
                                {isCrexiRent ? (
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
                                ) : null}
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
                            labels={isCrexiRent ? CREXI_MONTHS : MONTHS}
                            tooltipLabels={isCrexiRent ? CREXI_TOOLTIP_MONTHS : TOOLTIP_MONTHS}
                            visibleIndices={isCrexiRent ? CREXI_VISIBLE_MONTH_INDICES : VISIBLE_MONTH_INDICES}
                            gapIndex={isCrexiRent ? null : 7}
                            height={245}
                            yMinOverride={isRelativeRent ? relYMin : undefined}
                            yMaxOverride={isRelativeRent ? relYMax : undefined}
                            step={isRelativeRent ? 5 : 500}
                            showDelta={!isRelativeRent}
                            formatY={isRelativeRent ? fmtRelAxis : (v) => `$${Math.round(v).toLocaleString()}`}
                            formatEnd={isRelativeRent ? fmtRel : fmtRent}
                            formatRaw={fmtRent}
                            formatTooltip={
                                isRelativeRent
                                    ? (v, raw) => (raw ? `${fmtRel(v)} (${fmtRent(raw)})` : fmtRel(v))
                                    : fmtRent
                            }
                            volumeLabel={isCrexiRent ? "listings" : "units/wk"}
                            ariaLabel={`Median asking rent by county for ${bedLabel} apartments`}
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            {isCrexiRent
                                ? rentTier === "2_4"
                                    ? "Median asking rent · all bath counts · 2–4 unit apartments · furnished excluded · select a county to view volume."
                                    : rentTier === "5_50"
                                      ? "Median asking rent · all bath counts · 5–50 unit apartments · furnished excluded · select a county to view volume."
                                      : "Median asking rent · all bath counts · 50+ unit (REIT) apartments · furnished excluded · select a county to view volume."
                                : "Median asking rent · all bath counts · non-REIT apartments · furnished not excluded · select a county to view volume."}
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
                                    Return-to-office mandates and AI hiring absorbed core submarkets fast, but asking rents stalled once 1BRs crossed ~$4,000/mo—stretching days-on-market and forcing operators to trim ask prices.
                                </li>
                                <li>
                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                        Spillover tightened non-SF submarkets, with growth shifting to 2BRs.
                                    </span>{" "}
                                    Priced-out SF commuters kept outer-county occupancy high, while softer legacy-tech hiring capped 1BR pricing power and pushed demand into 2BR roommate and family layouts.
                                </li>
                                <li>
                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                        Class A REITs widened the spread over mid-market stock.
                                    </span>{" "}
                                    Amenity-rich 50+ unit communities captured high-earner relocations at a steep premium, leaving 2–50u walk-ups room to backfill value-conscious renters without matching Class A concessions.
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
                                        ? "Weekly Inventory Change"
                                        : "Weekly Inventory"
                                    : isRelativeSupply
                                      ? "Price Cuts Change"
                                      : "Share of Listings Cutting Rent"}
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
                            yMaxOverride={isRelativeSupply ? relSupplyMax : supplyMode === "cuts" ? 36 : undefined}
                            step={isRelativeSupply ? relSupplyStep : supplyMode === "inv" ? 500 : 10}
                            showDelta={!isRelativeSupply && supplyMode === "inv"}
                            formatY={
                                isRelativeSupply
                                    ? supplyMode === "inv"
                                        ? fmtRelAxis
                                        : fmtPpAxis
                                    : (v) => (supplyMode === "inv" ? `${Math.round(v).toLocaleString()}` : `${Math.round(v)}%`)
                            }
                            formatEnd={
                                isRelativeSupply
                                    ? supplyMode === "inv"
                                        ? fmtRel
                                        : fmtPp
                                    : (v) => (supplyMode === "inv" ? `${Math.round(v).toLocaleString()}/wk` : `${v.toFixed(1)}%`)
                            }
                            formatRaw={(raw) => (supplyMode === "inv" ? `${Math.round(raw).toLocaleString()}/wk` : `${raw.toFixed(1)}%`)}
                            formatTooltip={
                                isRelativeSupply
                                    ? supplyMode === "inv"
                                        ? (v, raw) => (raw !== null && raw !== undefined ? `${fmtRel(v)} (${Math.round(raw).toLocaleString()}/wk)` : fmtRel(v))
                                        : (v, raw) => (raw !== null && raw !== undefined ? `${fmtPp(v)} (${raw.toFixed(1)}%)` : fmtPp(v))
                                    : (v) => (supplyMode === "inv" ? `${Math.round(v).toLocaleString()}/wk` : `${v.toFixed(1)}%`)
                            }
                            ariaLabel="County rental supply and pricing stress"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            {supplyMode === "inv"
                                ? "All Zillow apartment listings (REIT & non-REIT) · REIT tracking starts Mar ’26 (complete weekly runs only)."
                                : "Share of non-REIT apartment listings active 7+ days that reduced asking rent during the month."}
                        </p>
                        <div className="border-t border-gray-200/70 pt-5 dark:border-gray-800">
                            <p className="text-xs font-semibold tracking-[0.12em] text-gray-500 uppercase dark:text-gray-400">
                                Key takeaways
                            </p>
                            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                                <li>
                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                        SF’s inventory build is concentrated above $4,000/mo, not across the board.
                                    </span>{" "}
                                    Sub-$4k SF units absorbed at the same pace as outer counties, while $4k+ non-REIT listings and Class A REIT availabilities stacked up as landlords tested pricing ahead of demand.
                                </li>
                                <li>
                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                        Seasonality explains the ~15% cut baseline; SF over-pricing explains the 31.8% spike.
                                    </span>{" "}
                                    Winter leasing slowdown lifted price cuts into the mid-teens across the East Bay, Peninsula, and South Bay—and near 20% on SF units under $4k—while $4k+ SF listings cut at roughly double that rate.
                                </li>
                                <li>
                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                        Outer counties drained inventory via spillover without matching SF concessions.
                                    </span>{" "}
                                    With non-REIT face rents well below SF’s rent-to-income ceiling, priced-out SF commuters and steady local absorption kept available stock tight and preserved renewal pricing power.
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Visual 3: City Spotlight */}
                    <div>
                        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">City Movers</h3>
                                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                    {moverWindow === "mom"
                                        ? "November vs. October median"
                                        : "Unfurnished apartments · adjusted for unit size, type & ZIP code"}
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

                        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
                            {(
                                [
                                    { title: "Fastest Rising", items: movers.rising, kind: "rising" },
                                    {
                                        title: moverWindow === "mom" ? "Softening" : "Slowest Growth",
                                        items: movers.lagging,
                                        kind: moverWindow === "mom" ? "softening" : "slowest",
                                    },
                                ] as const
                            ).map((group) => (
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
                                            const pct = Math.max(10, Math.round((Math.abs(r.change) / maxMoverAbs) * 100));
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
                                                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 03 · SALES, PRICING & DEBT */}
                <section id="sales" className="scroll-mt-20 space-y-16 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                                Sales &amp; Debt
                            </h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <SegmentedSwitch
                                ariaLabel="Unit tier"
                                value={tier}
                                onChange={setTier}
                                options={[
                                    { value: "5-50", label: "5–50 Units" },
                                    { value: "2-4", label: "2–4 Units" },
                                ]}
                            />
                            <SegmentedSwitch
                                ariaLabel="Sales view"
                                value={salesView}
                                onChange={setSalesView}
                                options={[
                                    { value: "closed", label: "Closed" },
                                    { value: "active", label: "For Sale" },
                                ]}
                            />
                        </div>
                    </div>

                    {/* Single-Value Sales Table */}
                    <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white dark:border-gray-800 dark:bg-gray-900/50">
                            {salesView === "closed" ? (
                                <table className="w-full min-w-[620px] text-left text-sm tabular-nums">
                                    <thead className="border-b border-gray-200/80 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                                        <tr>
                                            <th className="px-6 py-4 font-medium">County</th>
                                            <th className="px-4 py-4 text-right font-medium">$/Unit</th>
                                            <th className="px-4 py-4 text-right font-medium">$/SqFt</th>
                                            <th className="px-4 py-4 text-right font-medium">12-Mo Cap</th>
                                            <th className="px-4 py-4 text-right font-medium">Q3 Cap</th>
                                            <th className="px-4 py-4 text-right font-medium">Sales</th>
                                            <th className="px-6 py-4 text-right font-medium">Days to Sell</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200/70 dark:divide-gray-800">
                                        {SALES_CLOSED[tier].map((r) => (
                                            <tr key={r.county} className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-900/80">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{r.county}</td>
                                                <td className="px-4 py-4 text-right font-semibold text-gray-900 dark:text-gray-100">{r.ppu}</td>
                                                <td className="px-4 py-4 text-right text-gray-500 dark:text-gray-400">{r.ppsf}</td>
                                                <td
                                                    className={`px-4 py-4 text-right ${
                                                        !is24
                                                            ? "font-semibold text-blue-900 dark:text-blue-400"
                                                            : "text-gray-500 dark:text-gray-400"
                                                    }`}
                                                >
                                                    {r.cap}
                                                </td>
                                                <td className="px-4 py-4 text-right text-gray-500 dark:text-gray-400">{r.q3cap}</td>
                                                <td className="px-4 py-4 text-right text-gray-900 dark:text-gray-100">{r.vol}</td>
                                                <td className="px-6 py-4 text-right text-gray-500 dark:text-gray-400">{r.dom}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <table className="w-full min-w-[680px] text-left text-sm tabular-nums">
                                    <thead className="border-b border-gray-200/80 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                                        <tr>
                                            <th className="px-6 py-4 font-medium">County</th>
                                            <th className="px-4 py-4 text-right font-medium">{is24 ? "Ask GRM" : "Ask Cap"}</th>
                                            <th className="px-4 py-4 text-right font-medium">{is24 ? "Ask Cap" : "Ask GRM"}</th>
                                            <th className="px-4 py-4 text-right font-medium">Ask $/Unit</th>
                                            <th className="px-4 py-4 text-right font-medium">For Sale</th>
                                            <th className="px-4 py-4 text-right font-medium">Price Cuts</th>
                                            <th className="px-4 py-4 text-right font-medium">Avg Cut</th>
                                            <th className="px-6 py-4 text-right font-medium">6+ Mo Old</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200/70 dark:divide-gray-800">
                                        {SALES_ACTIVE[tier].map((r) => (
                                            <tr key={r.county} className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-900/80">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{r.county}</td>
                                                <td className="px-4 py-4 text-right font-semibold text-blue-900 dark:text-blue-400">
                                                    {is24 ? r.grm : r.cap}
                                                </td>
                                                <td className="px-4 py-4 text-right text-gray-500 dark:text-gray-400">
                                                    {is24 ? r.cap : r.grm}
                                                </td>
                                                <td className="px-4 py-4 text-right font-semibold text-gray-900 dark:text-gray-100">{r.ppu}</td>
                                                <td className="px-4 py-4 text-right text-gray-900 dark:text-gray-100">{r.active}</td>
                                                <td
                                                    className={`px-4 py-4 text-right font-semibold ${
                                                        parseFloat(r.cuts) >= 25
                                                            ? "text-red-600 dark:text-red-400"
                                                            : "text-gray-900 dark:text-gray-100"
                                                    }`}
                                                >
                                                    {r.cuts}
                                                </td>
                                                <td className="px-4 py-4 text-right text-gray-500 dark:text-gray-400">{r.avgCut}</td>
                                                <td className="px-6 py-4 text-right text-gray-500 dark:text-gray-400">{r.stale}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                    </div>

                    {/* Clean Single-Bar Leverage Visual */}
                    <div
                        id="cap-rates"
                        className="scroll-mt-20 space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50"
                    >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    5–50 Unit Cap Rate vs. Loan Cost
                                </h3>
                                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="inline-block w-4 border-t-2 border-dashed border-gray-500 dark:border-gray-400" />
                                        10-Yr Treasury 5.01%
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="inline-block w-4 border-t-2 border-dashed border-gray-800 dark:border-gray-100" />
                                        Agency loan 6.45%
                                    </span>
                                </div>
                            </div>
                            <div className="shrink-0">
                                <SegmentedSwitch
                                    ariaLabel="Cap rate period"
                                    value={capPeriod}
                                    onChange={setCapPeriod}
                                    options={[
                                        { value: "ttm", label: "12-Mo Closed" },
                                        { value: "q3", label: "Q3 Closed" },
                                        { value: "ask", label: "Nov Asking" },
                                    ]}
                                />
                            </div>
                        </div>

                        <svg viewBox={`0 0 ${capW} ${capH}`} className="h-auto w-full" role="img" aria-label="5-50 unit cap rates vs debt cost">
                            {[3, 4, 5, 6, 7, 8].map((v) => (
                                <g key={v}>
                                    <line
                                        x1={capX(v)}
                                        y1={capPad.t}
                                        x2={capX(v)}
                                        y2={capH - capPad.b}
                                        className="stroke-gray-200 dark:stroke-gray-800"
                                        strokeWidth={1}
                                        opacity={0.55}
                                    />
                                    <text x={capX(v)} y={capH - 6} textAnchor="middle" fontSize={12} className="fill-gray-500 dark:fill-gray-400">
                                        {v}%
                                    </text>
                                </g>
                            ))}

                            {/* 10Y Treasury 5.01% */}
                            <line
                                x1={capX(5.01)}
                                y1={capPad.t - 4}
                                x2={capX(5.01)}
                                y2={capH - capPad.b}
                                className="stroke-gray-500 dark:stroke-gray-400"
                                strokeWidth={2}
                                strokeDasharray="5,4"
                            />
                            <text
                                x={capX(5.01)}
                                y={capPad.t - 9}
                                textAnchor="middle"
                                fontSize={12}
                                fontWeight={600}
                                className="fill-gray-500 dark:fill-gray-300"
                            >
                                5.01%
                            </text>

                            {/* Agency loan 6.45% */}
                            <line
                                x1={capX(6.45)}
                                y1={capPad.t - 4}
                                x2={capX(6.45)}
                                y2={capH - capPad.b}
                                className="stroke-gray-800 dark:stroke-gray-100"
                                strokeWidth={2}
                                strokeDasharray="5,4"
                            />
                            <text
                                x={capX(6.45)}
                                y={capPad.t - 9}
                                textAnchor="middle"
                                fontSize={12}
                                fontWeight={600}
                                className="fill-gray-800 dark:fill-gray-100"
                            >
                                6.45%
                            </text>

                            {capItems.map((it, idx) => {
                                const rowH = capPlotH / capItems.length;
                                const cy = capPad.t + idx * rowH + rowH / 2;
                                return (
                                    <g key={it.name}>
                                        <text
                                            x={capPad.l - 14}
                                            y={cy + 4}
                                            textAnchor="end"
                                            fontSize={12}
                                            fontWeight={500}
                                            className="fill-gray-900 dark:fill-gray-100"
                                        >
                                            {it.name}
                                        </text>
                                        {it.val === null ? (
                                            <text x={capPad.l + 8} y={cy + 4} fontSize={12} className="fill-gray-500 dark:fill-gray-400">
                                                No disclosed Q3 caps
                                            </text>
                                        ) : (
                                            <>
                                                <rect
                                                    x={capPad.l}
                                                    y={cy - 6}
                                                    width={Math.max(8, capX(it.val) - capPad.l)}
                                                    height={12}
                                                    rx={6}
                                                    className="fill-[#0f1f4b] dark:fill-blue-400"
                                                />
                                                <text
                                                    x={capX(it.val) + 10}
                                                    y={cy + 4}
                                                    fontSize={12}
                                                    fontWeight={600}
                                                    className="fill-gray-900 dark:fill-gray-100"
                                                >
                                                    {it.val.toFixed(1)}%
                                                </text>
                                            </>
                                        )}
                                    </g>
                                );
                            })}
                        </svg>
                    </div>

                    {/* Commercial Loan Terms */}
                    <div>
                        <div className="mb-4">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Loan Terms</h3>
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white dark:border-gray-800 dark:bg-gray-900/50">
                            <table className="w-full min-w-[520px] text-left text-sm tabular-nums">
                                <thead className="border-b border-gray-200/80 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Loan Term</th>
                                        <th className="px-4 py-4 text-right font-medium">Rate</th>
                                        <th className="px-4 py-4 text-right font-medium">Min. DSCR</th>
                                        <th className="px-6 py-4 text-right font-medium">Max LTV</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200/70 dark:divide-gray-800">
                                    {loanData.rows.map((r) => (
                                        <tr key={r.term} className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-900/80">
                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{r.term}</td>
                                            <td className="px-4 py-4 text-right font-semibold text-blue-900 dark:text-blue-400">{r.rate}</td>
                                            <td className="px-4 py-4 text-right text-gray-900 dark:text-gray-100">{r.dscr}</td>
                                            <td className="px-6 py-4 text-right text-gray-500 dark:text-gray-400">{r.ltv}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{renderFormattedText(loanData.note)}</p>
                    </div>
                </section>

                {/* 04 · LOCAL ECONOMY */}
                <section id="economy" className="scroll-mt-20 space-y-12 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                            Employment
                        </h2>
                    </div>

                    <div className="divide-y divide-gray-200/80 border-y border-gray-200/80 dark:divide-gray-800 dark:border-gray-800">
                        {ECONOMY_SIGNALS.map((row) => (
                            <div key={row.county} className="grid grid-cols-1 gap-5 py-7 sm:grid-cols-12 sm:gap-8">
                                <div className="sm:col-span-3">
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{row.county}</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-4 tabular-nums sm:col-span-3 sm:grid-cols-1 sm:gap-3">
                                    <div>
                                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{row.metric1}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{row.label1}</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{row.metric2}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{row.label2}</p>
                                    </div>
                                </div>
                                <div className="space-y-1.5 text-sm sm:col-span-6">
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{row.summary}</p>
                                    <p className="leading-relaxed text-gray-600 dark:text-gray-400">{renderFormattedText(row.detail)}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-7 dark:border-gray-800 dark:bg-gray-900/50">
                            <div className="flex items-baseline justify-between gap-2 pb-4">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Top Hiring &amp; Expansions</h3>
                                <span className="text-xs text-gray-500 dark:text-gray-400">2026 leases &amp; hiring</span>
                            </div>
                            <ul className="divide-y divide-gray-200/70 dark:divide-gray-800">
                                {TOP_HIRING_EMPLOYERS.map((item) => (
                                    <li key={item.name} className="flex items-center justify-between gap-3 py-3 text-sm">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <EmployerLogo id={item.logo} />
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-baseline gap-x-2">
                                                    <span className="font-semibold text-gray-900 dark:text-gray-100">{item.name}</span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">{item.county}</span>
                                                </div>
                                                <p className="truncate text-xs text-gray-600 dark:text-gray-400">{item.detail}</p>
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
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Top WARN Layoffs</h3>
                                <span className="text-xs text-gray-500 dark:text-gray-400">CA EDD H2 2026</span>
                            </div>
                            <ul className="divide-y divide-gray-200/70 dark:divide-gray-800">
                                {TOP_WARN_LAYOFFS.map((item) => (
                                    <li key={item.name} className="flex items-center justify-between gap-3 py-3 text-sm">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <EmployerLogo id={item.logo} />
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-baseline gap-x-2">
                                                    <span className="font-semibold text-gray-900 dark:text-gray-100">{item.name}</span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">{item.county}</span>
                                                </div>
                                                <p className="truncate text-xs text-gray-600 dark:text-gray-400">{item.detail}</p>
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
                                <div key={item.name} id={rowId} className="grid scroll-mt-20 grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-8">
                                <div className="sm:col-span-4">
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{item.name}</h3>
                                    {item.status && <p className={`mt-1 text-xs font-semibold ${toneTextClass(item.tone)}`}>{item.status}</p>}
                                </div>
                                <div className="space-y-2 sm:col-span-8">
                                    {item.summary && <p className="font-semibold text-gray-900 dark:text-gray-100">{item.summary}</p>}
                                    {item.detail && (
                                        <p className="leading-relaxed text-gray-600 dark:text-gray-400">{renderFormattedText(item.detail)}</p>
                                    )}
                                    {item.points && (
                                        <ul className={`space-y-4 text-gray-600 dark:text-gray-400 ${item.summary ? "pt-1" : ""}`}>
                                            {item.points.map((pt) => (
                                                <li key={pt.label} className="space-y-1">
                                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{pt.label}</p>
                                                    <p className={`text-xs font-semibold ${toneTextClass(item.tone)}`}>{pt.date}</p>
                                                    <p className="leading-relaxed">{renderFormattedText(pt.text)}</p>
                                                </li>
                                            ))}
                                        </ul>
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
                                    Claim your portfolio for live valuations, automated rent comps, and regulatory alerts.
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
                                <span className="transition-transform duration-150 group-open:rotate-180">▾</span>
                            </summary>
                            <div className="mt-4 max-w-2xl space-y-2.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                                <p>
                                    <strong className="text-gray-900 dark:text-gray-100">Rents:</strong> Median asking rent (not average) across all
                                    bath counts combined (e.g., 2/1 and 2/2 together). Crexi covers unfurnished 2–4u, 5–50u, and 50+ unit (REIT)
                                    apartment history (Nov ’25–Nov ’26); Zillow rents and price cuts cover OpenMidmarket’s weekly non-REIT
                                    apartment index (Feb 16–Nov 30, 2026; $501–$29,999/mo; single-family homes and townhomes excluded; September
                                    had a collection gap). Weekly Inventory includes all Zillow apartments (REIT &amp; non-REIT) from Mar ’26
                                    using complete weekly runs. City Movers requires ≥30 active Nov units, and the YTD view filters to
                                    unfurnished units adjusted for size, type, and ZIP code.
                                </p>
                                <p>
                                    <strong className="text-gray-900 dark:text-gray-100">Sales &amp; Listings:</strong> Deduplicated county-recorder /
                                    Crexi closed comps (TTM Dec 2025 – Nov 2026, excluding fractional SF TICs and the Nov 2 48-building SF portfolio
                                    transfer; Alameda/San Mateo Nov public records remain partial due to recorder lag) paired with live Nov 2026
                                    LoopNet active listings.
                                </p>
                                <p>
                                    <strong className="text-gray-900 dark:text-gray-100">External:</strong> FRED (Nov 30 closes), Freddie Mac /
                                    Fannie Mae / DSCR rate sheets, CA EDD payroll employment &amp; county unemployment (Oct 2026 release), CA EDD
                                    WARN Act filings (H2 2026), Cushman &amp; Wakefield, Kidder Mathews, Savills, SPUR, CA HCD, and certified county
                                    registrars.
                                </p>
                            </div>
                        </details>
                    </div>
                </section>
            </main>
        </div>
    );
}
