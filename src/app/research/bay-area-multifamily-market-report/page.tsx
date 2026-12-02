import type { Metadata } from "next";
import Link from "next/link";
import { MarketBreadcrumbs, MarketFaqAccordion, MarketIcpCta, MarketMethodology, MarketPageShell } from "@/app/markets/market-page-shell";
import { marketPath } from "@/lib/markets/catalog";
import { getAllMarketSnapshots } from "@/lib/markets/server";
import {
    BAY_AREA_REPORT_PATH,
    bayAreaReportCitation,
    bayAreaReportDescription,
    bayAreaReportDocumentTitle,
    bayAreaReportFaqs,
    bayAreaReportJsonLd,
    buildBayAreaReport,
    RESEARCH_HUB_PATH,
    type ReportMarketRow,
} from "@/lib/research/bay-area-report";
import { buildPageMetadata } from "@/lib/seo";
import { formatCurrency, formatNumber, formatPercent } from "@/utils/format";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
    const report = buildBayAreaReport(await getAllMarketSnapshots());
    return buildPageMetadata({
        title: bayAreaReportDocumentTitle(report),
        description: bayAreaReportDescription(report),
        pathname: BAY_AREA_REPORT_PATH,
    });
}

function signedPercent(value: number | null, decimals: number): string {
    return value != null ? formatPercent(value, decimals, { showSign: true }) : "—";
}

function MarketTable({ title, caption, rows }: { title: string; caption: string; rows: readonly ReportMarketRow[] }) {
    if (rows.length === 0) return null;
    return (
        <section>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-gray-900 sm:text-xl dark:text-gray-100">{title}</h2>
                <span className="text-xs text-gray-500 dark:text-gray-400">{caption}</span>
            </div>
            <div className="overflow-x-auto rounded-xl border border-gray-200/80 bg-white dark:border-gray-800 dark:bg-gray-900/50">
                <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-gray-200/80 bg-gray-50/70 text-xs font-medium text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
                        <tr>
                            <th className="px-4 py-3 font-medium">Market</th>
                            <th className="px-4 py-3 text-right font-medium">Cap rate</th>
                            <th className="px-4 py-3 text-right font-medium">Median $/door</th>
                            <th className="px-4 py-3 text-right font-medium">$/door YoY</th>
                            <th className="px-4 py-3 text-right font-medium">Trades</th>
                            <th className="px-4 py-3 text-right font-medium">Trades YoY</th>
                            <th className="px-4 py-3 text-right font-medium">1BR rent</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/70 dark:divide-gray-800">
                        {rows.map((row) => {
                            const s = row.snapshot;
                            return (
                                <tr key={s.market.slug} className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-900/80">
                                    <td className="px-4 py-3">
                                        <Link
                                            href={marketPath(s.market.slug)}
                                            className="font-medium text-gray-900 hover:text-blue-900 hover:underline dark:text-gray-100 dark:hover:text-blue-400"
                                        >
                                            {s.market.name}
                                        </Link>
                                        <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">{s.market.region}</span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">
                                        {s.medianCapRate != null ? formatPercent(s.medianCapRate, 2) : "—"}
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">
                                        {s.medianPricePerDoor != null ? formatCurrency(s.medianPricePerDoor) : "—"}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-600 tabular-nums dark:text-gray-400">
                                        {signedPercent(s.pricePerDoorYoYPct, 1)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-600 tabular-nums dark:text-gray-400">
                                        {row.fullYearSalesCount > 0 ? formatNumber(row.fullYearSalesCount) : "—"}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-600 tabular-nums dark:text-gray-400">
                                        {signedPercent(row.salesVolumeYoYPct, 0)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-600 tabular-nums dark:text-gray-400">
                                        {s.medianRent1Br != null ? formatCurrency(s.medianRent1Br) : "—"}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default async function BayAreaMarketReportPage() {
    const report = buildBayAreaReport(await getAllMarketSnapshots());
    const faqs = bayAreaReportFaqs(report);
    const citation = bayAreaReportCitation(report);

    const hero = (
        <div>
            <MarketBreadcrumbs items={[{ label: "Research", href: RESEARCH_HUB_PATH }, { label: "Bay Area market report" }]} />
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-5xl dark:text-gray-100">
                Bay Area multifamily market report
                {report.periodLabel ? <span className="block text-gray-500 dark:text-gray-400">{report.periodLabel}</span> : null}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-gray-600 sm:text-lg dark:text-gray-400">
                Cap rates, price per door, and deal volume for {report.cities.length} Bay Area cities, ranked from closed multifamily sales and
                updated as new trades record.
            </p>
            {report.totalCitySales12Mo > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-gray-200/80 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Closed trades, last 4 full quarters</p>
                        <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums sm:text-3xl dark:text-gray-100">
                            {formatNumber(report.totalCitySales12Mo)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200/80 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Trades vs. prior year</p>
                        <p className="mt-1 text-2xl font-semibold tracking-tight text-blue-900 tabular-nums sm:text-3xl dark:text-blue-400">
                            {signedPercent(report.citySalesVolumeYoYPct, 0)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200/80 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Markets covered</p>
                        <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums sm:text-3xl dark:text-gray-100">
                            {report.cities.length} cities · {report.counties.length} counties
                        </p>
                    </div>
                </div>
            ) : null}
        </div>
    );

    return (
        <MarketPageShell jsonLd={bayAreaReportJsonLd(report)} hero={hero}>
            {report.findings.length > 0 ? (
                <section
                    aria-label="Key findings"
                    className="rounded-xl border border-gray-200/80 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900/50"
                >
                    <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">Key findings</h2>
                    <ul className="mt-3 space-y-3">
                        {report.findings.map((sentence) => (
                            <li key={sentence} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 sm:text-base dark:text-gray-300">
                                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-900 dark:bg-blue-400" />
                                <span>{sentence}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            {report.rankings.length > 0 ? (
                <section>
                    <h2 className="mb-4 text-lg font-semibold tracking-tight text-gray-900 sm:text-xl dark:text-gray-100">City rankings</h2>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                        {report.rankings.map((list) => (
                            <div
                                key={list.id}
                                id={list.id}
                                className="rounded-xl border border-gray-200/80 bg-white p-5 dark:border-gray-800 dark:bg-gray-900/50"
                            >
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{list.title}</h3>
                                <ol className="mt-3 space-y-2.5">
                                    {list.entries.map((item, index) => (
                                        <li key={item.slug} className="flex items-baseline justify-between gap-3 text-sm">
                                            <span className="min-w-0">
                                                <span className="mr-1.5 text-xs text-gray-400 tabular-nums">{index + 1}.</span>
                                                <Link
                                                    href={item.href}
                                                    className="font-medium text-gray-900 hover:text-blue-900 hover:underline dark:text-gray-100 dark:hover:text-blue-400"
                                                >
                                                    {item.name}
                                                </Link>
                                                {item.detail ? (
                                                    <span className="ml-1.5 text-xs text-gray-500 dark:text-gray-400">{item.detail}</span>
                                                ) : null}
                                            </span>
                                            <span className="shrink-0 font-semibold text-blue-900 tabular-nums dark:text-blue-400">{item.value}</span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}

            <MarketTable
                title="All tracked cities"
                caption="Cap rate and $/door: trailing 4 quarters · Trades: last 4 full quarters"
                rows={report.cities}
            />

            <MarketTable title="Counties" caption="Countywide totals include the cities above" rows={report.counties} />

            <section className="rounded-xl border border-gray-200/80 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-gray-900/50">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Cite this report</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    Writing about Bay Area apartment investment? Please credit OpenMidmarket and link to this page.
                </p>
                <p className="mt-3 rounded-lg bg-gray-50 px-3.5 py-2.5 font-mono text-xs break-words text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                    {citation}
                </p>
            </section>

            <MarketFaqAccordion items={faqs} />

            <MarketIcpCta placeLabel="the Bay Area" audience="research_report" />

            <MarketMethodology>
                Closed multifamily transactions are aggregated into quarterly buckets. Cap rates and price per door use the trailing four quarters,
                weighted by transaction count, matching each city&apos;s market page. Trade counts and year-over-year volume compare the last four
                complete quarters with the four before, so a quarter still in progress doesn&apos;t read as a slowdown; recent quarters can still
                rise as late sales record. Rankings include cities with at least five trades. Price per door excludes outliers below $20,000/door and
                cap rates are bounded at 12% to filter reporting errors. Asking rents are the latest weekly median for active 1-bedroom listings.
            </MarketMethodology>
        </MarketPageShell>
    );
}
