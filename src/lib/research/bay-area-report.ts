/**
 * Live quarterly Bay Area multifamily market report (`/research/bay-area-multifamily-market-report`).
 *
 * Built entirely from the same closed-sales and asking-rent snapshots that power
 * `/markets`, so every figure on the report is already public on the site. The
 * report adds rankings, quarter-over-year volume changes, and plain-language
 * findings that journalists, brokers, and investors can quote and link to.
 *
 * Every sentence is derived from live numbers and omitted when its inputs are
 * missing, never invented.
 */
import { ORGANIZATION_ID, SITE_ORIGIN, WEBSITE_ID } from "@/lib/organization";
import { marketPath, marketPlaceName } from "@/lib/markets/catalog";
import type { MarketFaq } from "@/lib/markets/copy";
import type { MarketSnapshot } from "@/lib/markets/server";
import { canonicalUrl, ORGANIZATION_NAME } from "@/lib/seo";
import { formatCurrency, formatNumber, formatPercent } from "@/utils/format";

export const BAY_AREA_REPORT_PATH = "/research/bay-area-multifamily-market-report";
export const RESEARCH_HUB_PATH = "/research";
export const BAY_AREA_REPORT_TITLE = "Bay Area Multifamily Market Report";

/** Minimum trailing 12-month trades before a city is ranked, so one or two sales can't top a list. */
const MIN_RANKED_SALES = 5;

export type ReportMarketRow = {
    snapshot: MarketSnapshot;
    /** Closed trades in the last four complete quarters (excludes the quarter in progress). */
    fullYearSalesCount: number;
    /** Closed trades in the four complete quarters before those. */
    priorYearSalesCount: number;
    /** % change in closed trade count, last four complete quarters vs. the four before. */
    salesVolumeYoYPct: number | null;
};

export type RankedEntry = {
    slug: string;
    name: string;
    href: string;
    value: string;
    detail?: string;
};

export type RankingList = {
    id: string;
    title: string;
    entries: RankedEntry[];
};

export type BayAreaReport = {
    /** Latest quarter present in the data, e.g. "Q4 2026". */
    periodLabel: string | null;
    cities: ReportMarketRow[];
    counties: ReportMarketRow[];
    /** City trades in the last four complete quarters. */
    totalCitySales12Mo: number;
    /** City trades in the four complete quarters before those. */
    totalCitySalesPrior12Mo: number;
    citySalesVolumeYoYPct: number | null;
    findings: string[];
    rankings: RankingList[];
};

/** True once the quarter starting at `bucketStart` (`YYYY-MM-DD`) has fully ended. */
function isCompleteQuarter(bucketStart: string, now: Date): boolean {
    const start = new Date(`${bucketStart}T00:00:00Z`);
    if (Number.isNaN(start.getTime())) return false;
    const end = new Date(start);
    end.setUTCMonth(end.getUTCMonth() + 3);
    return end <= now;
}

/**
 * Volume comparisons use complete quarters only, so a quarter still in progress
 * doesn't read as a drop in deal flow.
 */
function completeQuarterSales(snapshot: MarketSnapshot, now: Date): { current: number; prior: number } {
    const complete = snapshot.quarters.filter((q) => isCompleteQuarter(q.bucketStart, now));
    const sum = (qs: typeof complete) => qs.reduce((total, q) => total + q.salesCount, 0);
    return { current: sum(complete.slice(-4)), prior: sum(complete.slice(-8, -4)) };
}

function pctChange(current: number, prior: number): number | null {
    if (prior <= 0) return null;
    return Number((((current - prior) / prior) * 100).toFixed(1));
}

function toRow(snapshot: MarketSnapshot, now: Date): ReportMarketRow {
    const { current, prior } = completeQuarterSales(snapshot, now);
    return {
        snapshot,
        fullYearSalesCount: current,
        priorYearSalesCount: prior,
        salesVolumeYoYPct: pctChange(current, prior),
    };
}

/** Latest complete quarter in the data, so the report is dated by a quarter that has actually closed. */
function latestPeriodLabel(snapshots: readonly MarketSnapshot[], now: Date): string | null {
    let latest: { bucket: string; label: string } | null = null;
    for (const snapshot of snapshots) {
        for (const quarter of snapshot.quarters) {
            if (isCompleteQuarter(quarter.bucketStart, now) && (latest == null || quarter.bucketStart > latest.bucket)) {
                latest = { bucket: quarter.bucketStart, label: quarter.quarterLabel };
            }
        }
    }
    return latest?.label ?? null;
}

/** "up 12%" / "down 4%" / "flat" for prose. */
function changePhrase(pct: number): string {
    const rounded = Math.round(pct);
    if (rounded === 0) return "flat";
    return `${rounded > 0 ? "up" : "down"} ${formatPercent(Math.abs(rounded), 0)}`;
}

function entry(row: ReportMarketRow, value: string, detail?: string): RankedEntry {
    return {
        slug: row.snapshot.market.slug,
        name: row.snapshot.market.name,
        href: marketPath(row.snapshot.market.slug),
        value,
        detail,
    };
}

function topBy(
    rows: readonly ReportMarketRow[],
    pick: (row: ReportMarketRow) => number | null,
    direction: "desc" | "asc",
    limit = 3,
): Array<ReportMarketRow & { metric: number }> {
    return rows
        .flatMap((row) => {
            const metric = pick(row);
            return metric != null && row.snapshot.salesCount12Mo >= MIN_RANKED_SALES ? [{ ...row, metric }] : [];
        })
        .sort((a, b) => (direction === "desc" ? b.metric - a.metric : a.metric - b.metric))
        .slice(0, limit);
}

function salesDetail(row: ReportMarketRow): string {
    return `${formatNumber(row.snapshot.salesCount12Mo)} trades`;
}

function buildRankings(cities: readonly ReportMarketRow[]): RankingList[] {
    const lists: RankingList[] = [
        {
            id: "highest-cap-rates",
            title: "Highest cap rates",
            entries: topBy(cities, (r) => r.snapshot.medianCapRate, "desc").map((r) =>
                entry(r, formatPercent(r.metric, 2), salesDetail(r)),
            ),
        },
        {
            id: "lowest-cap-rates",
            title: "Lowest cap rates",
            entries: topBy(cities, (r) => r.snapshot.medianCapRate, "asc").map((r) =>
                entry(r, formatPercent(r.metric, 2), salesDetail(r)),
            ),
        },
        {
            id: "highest-price-per-door",
            title: "Highest price per door",
            entries: topBy(cities, (r) => r.snapshot.medianPricePerDoor, "desc").map((r) =>
                entry(r, formatCurrency(r.metric), salesDetail(r)),
            ),
        },
        {
            id: "lowest-price-per-door",
            title: "Lowest price per door",
            entries: topBy(cities, (r) => r.snapshot.medianPricePerDoor, "asc").map((r) =>
                entry(r, formatCurrency(r.metric), salesDetail(r)),
            ),
        },
        {
            id: "biggest-price-gains",
            title: "Biggest $/door gains, year over year",
            entries: topBy(cities, (r) => r.snapshot.pricePerDoorYoYPct, "desc")
                .filter((r) => r.metric > 0)
                .map((r) => entry(r, formatPercent(r.metric, 1, { showSign: true }), salesDetail(r))),
        },
        {
            id: "biggest-price-declines",
            title: "Biggest $/door declines, year over year",
            entries: topBy(cities, (r) => r.snapshot.pricePerDoorYoYPct, "asc")
                .filter((r) => r.metric < 0)
                .map((r) => entry(r, formatPercent(r.metric, 1, { showSign: true }), salesDetail(r))),
        },
        {
            id: "most-active",
            title: "Most active markets",
            entries: topBy(cities, (r) => r.fullYearSalesCount, "desc").map((r) =>
                entry(
                    r,
                    `${formatNumber(r.metric)} trades`,
                    r.salesVolumeYoYPct != null ? `${formatPercent(r.salesVolumeYoYPct, 0, { showSign: true })} trades vs. prior year` : undefined,
                ),
            ),
        },
    ];
    return lists.filter((list) => list.entries.length > 0);
}

function buildFindings(report: Omit<BayAreaReport, "findings" | "rankings">, rankings: readonly RankingList[]): string[] {
    const findings: string[] = [];
    const byId = new Map(rankings.map((list) => [list.id, list]));

    if (report.totalCitySales12Mo > 0) {
        const yoy =
            report.citySalesVolumeYoYPct != null
                ? `, ${changePhrase(report.citySalesVolumeYoYPct)} from ${formatNumber(report.totalCitySalesPrior12Mo)} the year before`
                : "";
        findings.push(
            `${formatNumber(report.totalCitySales12Mo)} multifamily buildings traded across the ${report.cities.length} tracked Bay Area cities over the last four full quarters${yoy}.`,
        );
    }

    const highCap = byId.get("highest-cap-rates")?.entries[0];
    const lowCap = byId.get("lowest-cap-rates")?.entries[0];
    if (highCap && lowCap && highCap.slug !== lowCap.slug) {
        findings.push(
            `${highCap.name} posted the highest median cap rate at ${highCap.value}, while ${lowCap.name} was the tightest at ${lowCap.value}.`,
        );
    }

    const highPpd = byId.get("highest-price-per-door")?.entries[0];
    const lowPpd = byId.get("lowest-price-per-door")?.entries[0];
    if (highPpd && lowPpd && highPpd.slug !== lowPpd.slug) {
        findings.push(
            `Price per door ranged from ${lowPpd.value} in ${lowPpd.name} to ${highPpd.value} in ${highPpd.name}.`,
        );
    }

    const gain = byId.get("biggest-price-gains")?.entries[0];
    const decline = byId.get("biggest-price-declines")?.entries[0];
    if (gain && decline) {
        findings.push(`${gain.name} saw the largest year-over-year $/door gain (${gain.value}); ${decline.name} saw the largest decline (${decline.value}).`);
    } else if (gain) {
        findings.push(`${gain.name} saw the largest year-over-year $/door gain at ${gain.value}.`);
    } else if (decline) {
        findings.push(`${decline.name} saw the largest year-over-year $/door decline at ${decline.value}.`);
    }

    return findings;
}

/** Assemble the report from `/markets` snapshots (cities ranked; counties shown for context only). */
export function buildBayAreaReport(snapshots: readonly MarketSnapshot[], now: Date = new Date()): BayAreaReport {
    const rows = snapshots.map((snapshot) => toRow(snapshot, now));
    const cities = rows.filter((row) => row.snapshot.market.kind === "city");
    const counties = rows.filter((row) => row.snapshot.market.kind === "county");

    const totalCitySales12Mo = cities.reduce((sum, row) => sum + row.fullYearSalesCount, 0);
    const totalCitySalesPrior12Mo = cities.reduce((sum, row) => sum + row.priorYearSalesCount, 0);

    const base = {
        periodLabel: latestPeriodLabel(snapshots, now),
        cities: [...cities].sort((a, b) => b.snapshot.salesCount12Mo - a.snapshot.salesCount12Mo),
        counties,
        totalCitySales12Mo,
        totalCitySalesPrior12Mo,
        citySalesVolumeYoYPct: pctChange(totalCitySales12Mo, totalCitySalesPrior12Mo),
    };
    const rankings = buildRankings(cities);
    return { ...base, rankings, findings: buildFindings(base, rankings) };
}

export function bayAreaReportDocumentTitle(report: BayAreaReport): string {
    return report.periodLabel ? `${BAY_AREA_REPORT_TITLE}, ${report.periodLabel}` : BAY_AREA_REPORT_TITLE;
}

export function bayAreaReportDescription(report: BayAreaReport): string {
    const period = report.periodLabel ? ` through ${report.periodLabel}` : "";
    const volume = report.totalCitySales12Mo > 0 ? ` across ${formatNumber(report.totalCitySales12Mo)} closed trades` : "";
    return `Quarterly Bay Area multifamily cap rates, price per door, and sales volume${period}${volume}, ranked by city for San Francisco, Oakland, San Jose, and more.`;
}

export function bayAreaReportCitation(report: BayAreaReport): string {
    const period = report.periodLabel ? `, ${report.periodLabel}` : "";
    return `${ORGANIZATION_NAME}, "${BAY_AREA_REPORT_TITLE}${period}," ${canonicalUrl(BAY_AREA_REPORT_PATH)}`;
}

export function bayAreaReportFaqs(report: BayAreaReport): MarketFaq[] {
    const faqs: MarketFaq[] = [];
    const ranking = (id: string) => report.rankings.find((list) => list.id === id)?.entries ?? [];

    const highCap = ranking("highest-cap-rates");
    if (highCap.length > 0) {
        faqs.push({
            question: "Which Bay Area cities have the highest multifamily cap rates?",
            answer: `Over the trailing four quarters, the highest median closed cap rates among tracked Bay Area cities were ${highCap
                .map((e) => `${e.name} (${e.value})`)
                .join(", ")}. Cap rates vary by vintage, rent-control exposure, and value-add upside.`,
        });
    }

    const lowPpd = ranking("lowest-price-per-door");
    if (lowPpd.length > 0) {
        faqs.push({
            question: "Where are Bay Area apartment buildings cheapest per unit?",
            answer: `The lowest median closed price per door among tracked Bay Area cities was in ${lowPpd
                .map((e) => `${e.name} (${e.value})`)
                .join(", ")}, based on closed multifamily sales over the trailing four quarters.`,
        });
    }

    if (report.totalCitySales12Mo > 0) {
        const yoy =
            report.citySalesVolumeYoYPct != null
                ? ` That is ${changePhrase(report.citySalesVolumeYoYPct)} from ${formatNumber(report.totalCitySalesPrior12Mo)} in the four quarters before.`
                : "";
        faqs.push({
            question: "How many multifamily buildings sold in the Bay Area last year?",
            answer: `${formatNumber(report.totalCitySales12Mo)} multifamily buildings traded across the ${report.cities.length} Bay Area cities in this report over the last four full quarters.${yoy}`,
        });
    }

    faqs.push({
        question: "How often is this report updated?",
        answer: "The figures refresh automatically as new closed sales are recorded, and the report rolls forward each quarter. Each city links to its own market page with five years of quarterly history.",
    });

    return faqs;
}

export function bayAreaReportJsonLd(report: BayAreaReport): Record<string, unknown> {
    const url = canonicalUrl(BAY_AREA_REPORT_PATH);
    const hubUrl = canonicalUrl(RESEARCH_HUB_PATH);
    const description = bayAreaReportDescription(report);
    const faqs = bayAreaReportFaqs(report);
    const name = bayAreaReportDocumentTitle(report);

    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Report",
                "@id": `${url}#report`,
                url,
                name,
                headline: name,
                description,
                isPartOf: { "@id": WEBSITE_ID },
                author: { "@id": ORGANIZATION_ID },
                publisher: { "@id": ORGANIZATION_ID },
                about: { "@type": "Place", name: "San Francisco Bay Area, CA" },
            },
            {
                "@type": "Dataset",
                "@id": `${url}#dataset`,
                name,
                description,
                url,
                license: `${SITE_ORIGIN}/terms`,
                creator: { "@id": ORGANIZATION_ID },
                publisher: { "@id": ORGANIZATION_ID },
                spatialCoverage: report.cities.map((row) => ({ "@type": "Place", name: marketPlaceName(row.snapshot.market) })),
                variableMeasured: ["Median Cap Rate", "Median Price Per Door", "Closed Multifamily Sales Volume", "Median Apartment Asking Rent"],
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: ORGANIZATION_NAME, item: `${SITE_ORIGIN}/` },
                    { "@type": "ListItem", position: 2, name: "Research", item: hubUrl },
                    { "@type": "ListItem", position: 3, name: BAY_AREA_REPORT_TITLE, item: url },
                ],
            },
            {
                "@type": "FAQPage",
                url,
                mainEntity: faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: { "@type": "Answer", text: faq.answer },
                })),
            },
        ],
    };
}

export function researchHubJsonLd(): Record<string, unknown> {
    const url = canonicalUrl(RESEARCH_HUB_PATH);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": `${url}#webpage`,
                url,
                name: "Bay Area Multifamily Research | OpenMidmarket",
                description: "Data-driven research on Bay Area multifamily cap rates, pricing, sales volume, and rents.",
                isPartOf: { "@id": WEBSITE_ID },
                publisher: { "@id": ORGANIZATION_ID },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: ORGANIZATION_NAME, item: `${SITE_ORIGIN}/` },
                    { "@type": "ListItem", position: 2, name: "Research", item: url },
                ],
            },
        ],
    };
}
