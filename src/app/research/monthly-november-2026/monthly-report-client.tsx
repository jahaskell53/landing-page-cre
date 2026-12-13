"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MarketBreadcrumbs } from "@/app/markets/market-page-shell";
import { APP_ORIGIN } from "@/lib/app-origin";
import { RESEARCH_HUB_PATH } from "@/lib/research/bay-area-report";
import {
    BALLOT_ITEMS,
    BRIEF_SHIFTS,
    CAP_COMPARE,
    CITY_MOVERS,
    CONCESSIONS_SERIES,
    COUNTIES,
    CREXI_MONTHS,
    CREXI_RENT_SERIES,
    CREXI_TOOLTIP_MONTHS,
    CREXI_VISIBLE_MONTH_INDICES,
    ECONOMY_SIGNALS,
    HERO_KPIS,
    INVENTORY_SERIES,
    LOAN_TERMS,
    MONTHS,
    RENT_CUTS_SERIES,
    RENT_SERIES,
    RENT_TAKEAWAYS,
    SALES_ACTIVE,
    SALES_CLOSED,
    SALES_TAKEAWAYS,
    TOOLTIP_MONTHS,
    VISIBLE_MONTH_INDICES,
    ZONING_ITEMS,
    type AssetTier,
    type CapPeriod,
    type CountyKey,
    type MoverWindow,
} from "@/lib/research/monthly-november-2026";

type RentSource = "zillow" | "crexi";
type RentScale = "abs" | "rel";
type SupplyMode = "inv" | "cuts" | "conc";
type SalesView = "closed" | "active";
type PolicyTab = "ballot" | "zoning";

type LineSeries = {
    key: CountyKey;
    name: string;
    lightColor: string;
    darkColor: string;
    values: readonly (number | null)[];
    rawValues?: readonly (number | null)[];
};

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
    ariaLabel: string;
}) {
    const [isolatedKey, setIsolatedKey] = useState<CountyKey | null>(null);
    const [hoverIdx, setHoverIdx] = useState<number | null>(null);
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const sync = () => setIsDark(document.documentElement.classList.contains("dark"));
        sync();
        const observer = new MutationObserver(sync);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }, []);

    const W = 720;
    const H = height;
    const pad = { t: 14, r: 16, b: 30, l: 52 };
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
                    const first = s.values.find((v) => v !== null) ?? null;
                    const delta = showDelta && first && latest !== null ? ((latest - first) / first) * 100 : null;
                    const dimmed = isolatedKey !== null && isolatedKey !== s.key;
                    return (
                        <button
                            key={s.key}
                            type="button"
                            onMouseEnter={() => setIsolatedKey(s.key)}
                            onMouseLeave={() => setIsolatedKey(null)}
                            onClick={() => setIsolatedKey((cur) => (cur === s.key ? null : s.key))}
                            className={`cursor-pointer rounded-xl border border-gray-200/80 bg-gray-50/70 px-3.5 py-2.5 text-left transition-opacity dark:border-gray-800 dark:bg-gray-900/60 ${
                                dimmed ? "opacity-45" : "opacity-100"
                            }`}
                        >
                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                                <span className="truncate">{s.name}</span>
                            </div>
                            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                                <span className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    {latest !== null ? formatEnd(latest, latestRaw) : "—"}
                                </span>
                                {delta !== null ? (
                                    <span
                                        className={`text-xs font-medium ${
                                            delta >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-gray-500 dark:text-gray-400"
                                        }`}
                                    >
                                        {delta >= 0 ? "+" : ""}
                                        {delta.toFixed(0)}%
                                    </span>
                                ) : latestRaw !== null ? (
                                    <span className="text-xs text-gray-500 dark:text-gray-400">{formatRaw(latestRaw)}</span>
                                ) : null}
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Full-width SVG Plot + Inline Hover Readout */}
            <div className="relative">
                <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={ariaLabel}>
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
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}

export function MonthlyReportClient() {
    const [bed, setBed] = useState<1 | 2>(1);
    const [rentSource, setRentSource] = useState<RentSource>("crexi");
    const [rentScale, setRentScale] = useState<RentScale>("rel");
    const [supplyMode, setSupplyMode] = useState<SupplyMode>("inv");
    const [supplyScale, setSupplyScale] = useState<RentScale>("abs");
    const [moverWindow, setMoverWindow] = useState<MoverWindow>("ytd");
    const [tier, setTier] = useState<AssetTier>("5-50");
    const [salesView, setSalesView] = useState<SalesView>("closed");
    const [capPeriod, setCapPeriod] = useState<CapPeriod>("ttm");
    const [loanTier, setLoanTier] = useState<AssetTier>("5-50");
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
    const rentBaseMonth = isCrexiRent ? "Nov ’25" : "Feb ’26";
    const fmtRel = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
    const fmtRelAxis = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v)}%`;
    const fmtPp = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)} pp`;
    const fmtPpAxis = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v)} pp`;
    const fmtRent = (v: number) => `$${(Math.round(v / 100) * 100).toLocaleString()}`;

    const rentSeries: LineSeries[] = COUNTIES.map((c) => {
        const raw = isCrexiRent ? CREXI_RENT_SERIES[bed][c.key] : RENT_SERIES[bed][c.key];
        if (!isRelativeRent) {
            return { ...c, values: raw };
        }
        const base = raw.find((v) => v !== null) ?? null;
        return {
            ...c,
            values: raw.map((v) => (v === null || !base ? null : ((v - base) / base) * 100)),
            rawValues: raw,
        };
    });

    const relRentVals = isRelativeRent ? rentSeries.flatMap((s) => s.values.filter((v): v is number => v !== null)) : [];
    const relMinRaw = relRentVals.length > 0 ? Math.min(0, ...relRentVals) : 0;
    const relMaxRaw = relRentVals.length > 0 ? Math.max(10, ...relRentVals) : 30;
    const relYMin = relMinRaw < 0 ? Math.floor(relMinRaw / 5) * 5 : 0;
    const relYMax = Math.ceil((relMaxRaw + 2) / 5) * 5;

    const isRelativeSupply = supplyScale === "rel";
    const supplySeries: LineSeries[] = COUNTIES.map((c) => {
        const raw =
            supplyMode === "inv"
                ? INVENTORY_SERIES[bed][c.key]
                : supplyMode === "cuts"
                  ? RENT_CUTS_SERIES[c.key]
                  : CONCESSIONS_SERIES[bed][c.key];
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
    const relSupplyStep = supplyMode === "inv" ? 10 : supplyMode === "cuts" ? 5 : 1;
    const relSupplyMin =
        relSupplyVals.length > 0
            ? Math.floor((Math.min(0, ...relSupplyVals) - (supplyMode === "conc" ? 0.5 : 2)) / relSupplyStep) * relSupplyStep
            : -10;
    const relSupplyMax =
        relSupplyVals.length > 0
            ? Math.ceil((Math.max(supplyMode === "conc" ? 1 : 5, ...relSupplyVals) + (supplyMode === "conc" ? 0.5 : 2)) / relSupplyStep) *
              relSupplyStep
            : 10;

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

    const loanData = LOAN_TERMS[loanTier];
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
                <div className="mx-auto max-w-4xl px-6 pt-12 pb-20 sm:px-10 sm:pt-16 sm:pb-24">
                    <MarketBreadcrumbs items={[{ label: "Research", href: RESEARCH_HUB_PATH }, { label: "Monthly Report — November 2026" }]} />

                    <p className="mt-2 text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
                        OpenMidmarket Monthly · November 2026
                    </p>

                    <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-gray-900 sm:text-5xl sm:leading-[1.08] dark:text-gray-100">
                        SF &amp; Bay Area Mid-Market Multifamily Intelligence
                    </h1>

                    <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 dark:text-gray-400">
                        Built by owners and brokers, for owners and brokers. Tracking 2–4 and 5–50-unit assets across San Francisco, San Mateo,
                        Santa Clara, and Alameda Counties.
                    </p>

                    {/* Clean Section Jump Links */}
                    <nav
                        aria-label="Report sections"
                        className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                        <a href="#brief" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            01 Brief
                        </a>
                        <a href="#rents" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            02 Rents
                        </a>
                        <a href="#sales" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            03 Sales &amp; Debt
                        </a>
                        <a href="#economy" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            04 Economy
                        </a>
                        <a href="#policy" className="transition-colors hover:text-gray-900 dark:hover:text-gray-100">
                            05 Policy &amp; Zoning
                        </a>
                    </nav>

                    {/* Clean 4-KPI Strip */}
                    <div className="mt-14 grid grid-cols-2 gap-x-10 gap-y-8 border-t border-gray-200/80 pt-10 tabular-nums lg:grid-cols-4 dark:border-gray-800">
                        {HERO_KPIS.map((kpi) => (
                            <div key={kpi.label}>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{kpi.label}</p>
                                <p
                                    className={`mt-2 text-3xl font-semibold tracking-tight ${
                                        kpi.accent ? "text-blue-900 dark:text-blue-400" : "text-gray-900 dark:text-gray-100"
                                    }`}
                                >
                                    {kpi.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Main Editorial Flow */}
            <main className="mx-auto max-w-4xl px-6 sm:px-10">
                {/* 01 · EXECUTIVE SUMMARY */}
                <section id="brief" className="scroll-mt-20 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <p className="text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
                        01 · The 60-Second Brief
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                        Four shifts that matter this month
                    </h2>

                    <div className="mt-12 divide-y divide-gray-200/80 dark:divide-gray-800">
                        {BRIEF_SHIFTS.map((item) => (
                            <div key={item.stat} className="flex flex-col gap-1.5 py-6 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-8">
                                <span className={`shrink-0 text-base font-semibold tabular-nums sm:w-28 ${toneTextClass(item.tone)}`}>
                                    {item.stat}
                                </span>
                                <p className="text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">
                                    <strong className="font-semibold text-gray-900 dark:text-gray-100">{item.lead}</strong> {item.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 02 · RENTAL MARKET & SUPPLY */}
                <section id="rents" className="scroll-mt-20 space-y-16 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
                                02 · Rental Market &amp; Supply
                            </p>
                            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                                County rents &amp; supply
                            </h2>
                        </div>

                        <SegmentedSwitch
                            ariaLabel="Bedroom filter"
                            value={bed}
                            onChange={setBed}
                            options={[
                                { value: 1, label: "1-Bedroom" },
                                { value: 2, label: "2-Bedroom" },
                            ]}
                        />
                    </div>

                    {/* Visual 1: County Rent Curve */}
                    <div className="space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {isRelativeRent ? `Rent Growth (${rentBaseMonth} = 0%) — ${bedLabel}` : `Median Asking Rent — ${bedLabel}`}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <SegmentedSwitch
                                    ariaLabel="Rent data source"
                                    value={rentSource}
                                    onChange={setRentSource}
                                    options={[
                                        { value: "crexi", label: "Crexi 12M YoY" },
                                        { value: "zillow", label: "Zillow ’26" },
                                    ]}
                                />
                                <SegmentedSwitch
                                    ariaLabel="Rent chart scale"
                                    value={rentScale}
                                    onChange={setRentScale}
                                    options={[
                                        { value: "rel", label: "Relative %" },
                                        { value: "abs", label: "Absolute" },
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
                            ariaLabel={`Median asking rent by county for ${bedLabel} apartments`}
                        />
                    </div>

                    {/* Visual 2: Supply / Cuts / Concessions */}
                    <div className="space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {supplyMode === "inv"
                                    ? isRelativeSupply
                                        ? `Inventory Change (Feb ’26 = 0%) — ${bedLabel}`
                                        : `Active Weekly Inventory — ${bedLabel}`
                                    : supplyMode === "cuts"
                                      ? isRelativeSupply
                                          ? "Rent Cuts Shift (Mar ’26 = 0 pp) — 1–2BR"
                                          : "Multi-Week Rent Cuts (%) — 1–2BR"
                                      : isRelativeSupply
                                        ? `Concessions Shift (Feb ’26 = 0 pp) — ${bedLabel}`
                                        : `Active Rental Concessions (%) — ${bedLabel}`}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <SegmentedSwitch
                                    ariaLabel="Supply metric"
                                    value={supplyMode}
                                    onChange={setSupplyMode}
                                    options={[
                                        { value: "inv", label: "Inventory" },
                                        { value: "cuts", label: "Rent Cuts %" },
                                        { value: "conc", label: "Concessions %" },
                                    ]}
                                />
                                <SegmentedSwitch
                                    ariaLabel="Supply chart scale"
                                    value={supplyScale}
                                    onChange={setSupplyScale}
                                    options={[
                                        { value: "abs", label: "Absolute" },
                                        { value: "rel", label: "Relative" },
                                    ]}
                                />
                            </div>
                        </div>
                        <SmoothCountyChart
                            series={supplySeries}
                            height={225}
                            yMinOverride={isRelativeSupply ? relSupplyMin : 0}
                            yMaxOverride={
                                isRelativeSupply ? relSupplyMax : supplyMode === "cuts" ? 36 : supplyMode === "conc" ? 8 : undefined
                            }
                            step={isRelativeSupply ? relSupplyStep : supplyMode === "inv" ? 200 : supplyMode === "cuts" ? 10 : 2}
                            showDelta={!isRelativeSupply && supplyMode === "inv"}
                            formatY={
                                isRelativeSupply
                                    ? supplyMode === "inv"
                                        ? fmtRelAxis
                                        : fmtPpAxis
                                    : (v) => (supplyMode === "inv" ? `${Math.round(v)}` : `${Math.round(v)}%`)
                            }
                            formatEnd={
                                isRelativeSupply
                                    ? supplyMode === "inv"
                                        ? fmtRel
                                        : fmtPp
                                    : (v) => (supplyMode === "inv" ? `${Math.round(v)}/wk` : `${v.toFixed(1)}%`)
                            }
                            formatRaw={(raw) => (supplyMode === "inv" ? `${Math.round(raw)}/wk` : `${raw.toFixed(1)}%`)}
                            formatTooltip={
                                isRelativeSupply
                                    ? supplyMode === "inv"
                                        ? (v, raw) => (raw !== null && raw !== undefined ? `${fmtRel(v)} (${Math.round(raw)}/wk)` : fmtRel(v))
                                        : (v, raw) => (raw !== null && raw !== undefined ? `${fmtPp(v)} (${raw.toFixed(1)}%)` : fmtPp(v))
                                    : (v) => (supplyMode === "inv" ? `${Math.round(v)}/wk` : `${v.toFixed(1)}%`)
                            }
                            ariaLabel="County rental supply and pricing stress"
                        />
                    </div>

                    {/* Visual 3: City Spotlight */}
                    <div>
                        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                                    City Spotlight: {moverWindow === "mom" ? "November Movers" : "Year-to-Date Movers"} ({bed}BR)
                                </h3>
                                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                    {moverWindow === "mom"
                                        ? "Nov vs. Oct · Raw median · Zillow non-REIT (30+u)"
                                        : "Feb → Nov ’26 · Quality-adjusted (same-ZIP, unfurnished) · Zillow non-REIT"}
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
                                <div key={group.title} className="space-y-5">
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
                                    <div className="space-y-5">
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
                                                    <div className="flex justify-between text-xs text-gray-500 tabular-nums dark:text-gray-400">
                                                        <span>{r.secondaryLabel}</span>
                                                        <span>{r.units} active</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Three One-Line Takeaways */}
                    <div className="grid grid-cols-1 gap-6 border-t border-gray-200/80 pt-6 text-sm text-gray-600 sm:grid-cols-3 dark:border-gray-800 dark:text-gray-400">
                        {RENT_TAKEAWAYS.map((item) => (
                            <p key={item.lead}>
                                <strong className="mb-1 block font-semibold text-gray-900 dark:text-gray-100">{item.lead}</strong>
                                {item.body}
                            </p>
                        ))}
                    </div>

                    {/* Quiet Platform CTA #1 */}
                    <div className="flex flex-col gap-3 border-y border-gray-200/80 py-5 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
                        <p className="text-gray-600 dark:text-gray-400">
                            See 55+ Bay Area city rent charts and run a 3-mode rent comp on your property in{" "}
                            <strong className="font-semibold text-gray-900 dark:text-gray-100">OpenMidmarket</strong>.
                        </p>
                        <a
                            href={`${APP_ORIGIN}/rent`}
                            className="shrink-0 text-xs font-semibold text-blue-900 transition-opacity hover:opacity-75 dark:text-blue-400"
                        >
                            Open Rent Comps →
                        </a>
                    </div>
                </section>

                {/* 03 · SALES, PRICING & DEBT */}
                <section id="sales" className="scroll-mt-20 space-y-16 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
                                03 · Sales, Pricing &amp; Debt
                            </p>
                            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                                Pricing, velocity &amp; loan terms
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
                                    { value: "closed", label: "Closed (TTM)" },
                                    { value: "active", label: "Active (Nov)" },
                                ]}
                            />
                        </div>
                    </div>

                    {/* Single-Value Sales Table */}
                    <div>
                        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {salesView === "closed"
                                    ? `${tier} Units · Verified Closed Sales (TTM Dec 2025 – Nov 2026)`
                                    : `${tier} Units · Live Active Inventory & Price Cuts (November 2026)`}
                            </h3>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {salesView === "closed"
                                    ? is24
                                        ? "Focus on $/Unit and $/SqFt; 2–4u cap rates are owner-user skewed"
                                        : "Excludes SF TICs & Nov 2 48-bldg portfolio; Alameda/San Mateo Nov partial"
                                    : "0.0% of 5–50u listings raised price (1.7% in 2–4u)"}
                            </span>
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white dark:border-gray-800 dark:bg-gray-900/50">
                            {salesView === "closed" ? (
                                <table className="w-full min-w-[620px] text-left text-sm tabular-nums">
                                    <thead className="border-b border-gray-200/80 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                                        <tr>
                                            <th className="px-6 py-4 font-medium">County</th>
                                            <th className="px-4 py-4 text-right font-medium">Med $/Unit</th>
                                            <th className="px-4 py-4 text-right font-medium">Med $/SqFt</th>
                                            <th className="px-4 py-4 text-right font-medium">TTM Cap</th>
                                            <th className="px-4 py-4 text-right font-medium">Q3 Cap</th>
                                            <th className="px-4 py-4 text-right font-medium">Trades</th>
                                            <th className="px-6 py-4 text-right font-medium">Med DOM</th>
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
                                            <th className="px-4 py-4 text-right font-medium">Active</th>
                                            <th className="px-4 py-4 text-right font-medium">Price Cuts</th>
                                            <th className="px-4 py-4 text-right font-medium">Avg Cut</th>
                                            <th className="px-6 py-4 text-right font-medium">≥180d</th>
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
                    </div>

                    {/* Clean Single-Bar Leverage Visual */}
                    <div className="space-y-6 rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-8 dark:border-gray-800 dark:bg-gray-900/50">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="space-y-2">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        Building Yield (Cap Rate) vs. Loan Cost — 5–50 Units
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                        Past 6.45% (green) yields more than a standard agency loan costs; below requires rent growth or extra cash down.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="inline-block w-4 border-t-2 border-dashed border-gray-500 dark:border-gray-400" />
                                        10Y Treasury 5.01%
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="inline-block w-4 border-t-2 border-dashed border-gray-800 dark:border-gray-100" />
                                        Agency loan 6.45%
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="inline-block size-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                                        Above loan cost (positive leverage)
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="inline-block size-2 rounded-full bg-[#0f1f4b] dark:bg-blue-400" />
                                        Below loan cost (negative leverage)
                                    </span>
                                </div>
                            </div>
                            <div className="shrink-0">
                                <SegmentedSwitch
                                    ariaLabel="Cap rate period"
                                    value={capPeriod}
                                    onChange={setCapPeriod}
                                    options={[
                                        { value: "ttm", label: "TTM Closed" },
                                        { value: "q3", label: "Q3 Closed" },
                                        { value: "ask", label: "Nov Ask" },
                                    ]}
                                />
                            </div>
                        </div>

                        <svg viewBox={`0 0 ${capW} ${capH}`} className="h-auto w-full" role="img" aria-label="5-50 unit cap rates vs debt cost">
                            {/* Subtle positive-leverage zone past 6.45% */}
                            <rect
                                x={capX(6.45)}
                                y={capPad.t}
                                width={capW - capPad.r - capX(6.45)}
                                height={capPlotH}
                                className="fill-emerald-500/[0.06] dark:fill-emerald-400/[0.07]"
                            />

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
                                const spread = it.val !== null ? it.val - 6.45 : null;
                                const spreadText =
                                    spread !== null ? `${spread >= 0 ? "+" : ""}${spread.toFixed(1)}%` : "";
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
                                                    className={
                                                        it.val >= 6.45
                                                            ? "fill-emerald-600 dark:fill-emerald-400"
                                                            : "fill-[#0f1f4b] dark:fill-blue-400"
                                                    }
                                                />
                                                <text
                                                    x={capX(it.val) + 10}
                                                    y={cy + 4}
                                                    fontSize={12}
                                                    fontWeight={600}
                                                    className="fill-gray-900 dark:fill-gray-100"
                                                >
                                                    {it.val.toFixed(1)}%{" "}
                                                    <tspan
                                                        fontWeight={500}
                                                        className={
                                                            it.val >= 6.45
                                                                ? "fill-emerald-700 dark:fill-emerald-400"
                                                                : "fill-gray-500 dark:fill-gray-400"
                                                        }
                                                    >
                                                        ({spreadText})
                                                    </tspan>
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
                        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Commercial Loan Terms (Nov 30, 2026)</h3>
                                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">5Y UST 4.85% · 10Y UST 5.01% · SOFR 3.91%</p>
                            </div>
                            <SegmentedSwitch
                                ariaLabel="Loan tier"
                                value={loanTier}
                                onChange={setLoanTier}
                                options={[
                                    { value: "5-50", label: "5–50 Units" },
                                    { value: "2-4", label: "2–4 Units" },
                                ]}
                            />
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white dark:border-gray-800 dark:bg-gray-900/50">
                            <table className="w-full min-w-[520px] text-left text-sm tabular-nums">
                                <thead className="border-b border-gray-200/80 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Loan Term</th>
                                        <th className="px-4 py-4 text-right font-medium">Indicative Rate</th>
                                        <th className="px-4 py-4 text-right font-medium">Min. DSCR</th>
                                        <th className="px-6 py-4 text-right font-medium">Program Max LTV</th>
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
                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{loanData.note}</p>
                    </div>

                    {/* Three One-Line Takeaways */}
                    <div className="grid grid-cols-1 gap-6 border-t border-gray-200/80 pt-6 text-sm text-gray-600 sm:grid-cols-3 dark:border-gray-800 dark:text-gray-400">
                        {SALES_TAKEAWAYS.map((item) => (
                            <p key={item.lead}>
                                <strong className="mb-1 block font-semibold text-gray-900 dark:text-gray-100">{item.lead}</strong>
                                {item.body}
                            </p>
                        ))}
                    </div>

                    {/* Quiet Platform CTA #2 */}
                    <div className="flex flex-col gap-3 border-y border-gray-200/80 py-5 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
                        <p className="text-gray-600 dark:text-gray-400">
                            Track off-market comps, active price drops, and live neighborhood cap spreads on{" "}
                            <strong className="font-semibold text-gray-900 dark:text-gray-100">OpenMidmarket</strong>.
                        </p>
                        <Link
                            href="/markets"
                            className="shrink-0 text-xs font-semibold text-blue-900 transition-opacity hover:opacity-75 dark:text-blue-400"
                        >
                            Explore Sales Comps →
                        </Link>
                    </div>
                </section>

                {/* 04 · LOCAL ECONOMY */}
                <section id="economy" className="scroll-mt-20 space-y-12 border-b border-gray-200/80 py-20 sm:py-28 dark:border-gray-800">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
                            04 · Local Economy &amp; Employment
                        </p>
                        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                            Jobs, major investments &amp; hiring
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
                            How office leasing, company expansions, and net payroll job growth (CA EDD, Oct ’25–Oct ’26) are shaping renter
                            demand in each county.
                        </p>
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
                                    <div>
                                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{row.metric3}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{row.label3}</p>
                                    </div>
                                </div>
                                <div className="space-y-1.5 text-sm sm:col-span-6">
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{row.summary}</p>
                                    <p className="leading-relaxed text-gray-600 dark:text-gray-400">{row.detail}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 05 · POLICY & ZONING */}
                <section id="policy" className="scroll-mt-20 space-y-12 py-20 sm:py-28">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.14em] text-blue-900 uppercase dark:text-blue-400">
                                05 · Policy &amp; Zoning Watch
                            </p>
                            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-gray-100">
                                Deadlines &amp; upzoning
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
                        {policyRows.map((item) => (
                            <div key={item.name} className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:gap-8">
                                <div className="sm:col-span-4">
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{item.name}</h3>
                                    <p className={`mt-1 text-xs font-semibold ${toneTextClass(item.tone)}`}>{item.status}</p>
                                </div>
                                <div className="space-y-2 sm:col-span-8">
                                    <p className="font-semibold text-gray-900 dark:text-gray-100">{item.summary}</p>
                                    {item.detail && <p className="leading-relaxed text-gray-600 dark:text-gray-400">{item.detail}</p>}
                                    {item.points && (
                                        <ul className="space-y-2 pt-1 text-gray-600 dark:text-gray-400">
                                            {item.points.map((pt) => (
                                                <li key={pt.label} className="leading-relaxed">
                                                    <strong className="font-medium text-gray-900 dark:text-gray-100">{pt.label}</strong>{" "}
                                                    {pt.text}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        ))}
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
                                    <strong className="text-gray-900 dark:text-gray-100">Rents (Feb 16–Nov 30, 2026):</strong> OpenMidmarket weekly
                                    Zillow non-REIT pure apartment index ($501–$29,999/mo; SFR/townhomes excluded). September had a collection gap;
                                    Nov ’25–Nov ’26 YoY figures cross-check against Crexi 2–50u unit-rent history. City spotlight requires ≥30 active
                                    Nov units.
                                </p>
                                <p>
                                    <strong className="text-gray-900 dark:text-gray-100">Sales &amp; Listings:</strong> Deduplicated county-recorder /
                                    Crexi closed comps (TTM Dec 2025 – Nov 2026, excluding fractional SF TICs and the Nov 2 48-building SF portfolio
                                    transfer; Alameda/San Mateo Nov public records remain partial due to recorder lag) paired with live Nov 2026
                                    LoopNet active listings.
                                </p>
                                <p>
                                    <strong className="text-gray-900 dark:text-gray-100">External:</strong> FRED (Nov 30 closes), Freddie Mac /
                                    Fannie Mae / DSCR rate sheets, CA EDD payroll employment &amp; county unemployment (Oct 2026 release), Cushman
                                    &amp; Wakefield, Kidder Mathews, Savills, SPUR, CA HCD, and certified county registrars.
                                </p>
                            </div>
                        </details>
                    </div>
                </section>
            </main>
        </div>
    );
}
