import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MarketIcpCta, MarketPageShell } from "@/app/markets/market-page-shell";
import { APP_ORIGIN } from "@/lib/app-origin";
import { getAllMarketSnapshots } from "@/lib/markets/server";
import {
    BAY_AREA_REPORT_PATH,
    bayAreaReportDescription,
    bayAreaReportDocumentTitle,
    buildBayAreaReport,
    RESEARCH_HUB_PATH,
    researchHubJsonLd,
} from "@/lib/research/bay-area-report";
import {
    MONTHLY_NOV_2026_DESCRIPTION,
    MONTHLY_NOV_2026_PATH,
    MONTHLY_NOV_2026_SHORT_TITLE,
} from "@/lib/research/monthly-november-2026";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
    title: "Bay Area Multifamily Research & Market Reports | OpenMidmarket",
    description:
        "Data-driven research on Bay Area multifamily cap rates, price per door, sales volume, and apartment rents, built from closed sales and live listings.",
    pathname: RESEARCH_HUB_PATH,
});

const DATA_PAGES = [
    { label: "Bay Area cap rates & $/door by market", href: "/markets", external: false },
    { label: "Bay Area apartment rent by city", href: `${APP_ORIGIN}/rent`, external: true },
    { label: "Bay Area parking costs by city", href: `${APP_ORIGIN}/parking`, external: true },
] as const;

export default async function ResearchHubPage() {
    const report = buildBayAreaReport(await getAllMarketSnapshots());

    const hero = (
        <div>
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-5xl dark:text-gray-100">Bay Area multifamily research</h1>
            <p className="mt-3 max-w-2xl text-base text-gray-600 sm:text-lg dark:text-gray-400">
                Reports on cap rates, pricing, deal volume, and rents across Bay Area apartment markets, built from closed sales and live listings.
            </p>
        </div>
    );

    return (
        <MarketPageShell jsonLd={researchHubJsonLd()} hero={hero}>
            <section>
                <h2 className="mb-4 text-lg font-semibold tracking-tight text-gray-900 sm:text-xl dark:text-gray-100">Reports</h2>
                <div className="space-y-4">
                    <Link
                        href={MONTHLY_NOV_2026_PATH}
                        className="group flex items-start justify-between gap-4 rounded-xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all hover:border-blue-900/40 hover:shadow-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-blue-400/40"
                    >
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-blue-900 uppercase dark:text-blue-400">
                                Monthly · November 2026
                            </p>
                            <p className="mt-1.5 text-lg font-semibold tracking-tight text-gray-900 group-hover:text-blue-900 dark:text-gray-100 dark:group-hover:text-blue-400">
                                {MONTHLY_NOV_2026_SHORT_TITLE}
                            </p>
                            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                                {MONTHLY_NOV_2026_DESCRIPTION}
                            </p>
                        </div>
                        <ArrowRight className="mt-1 size-4 shrink-0 text-gray-400/70 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-900 dark:group-hover:text-blue-400" />
                    </Link>

                    <Link
                        href={BAY_AREA_REPORT_PATH}
                        className="group flex items-start justify-between gap-4 rounded-xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all hover:border-blue-900/40 hover:shadow-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-blue-400/40"
                    >
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-blue-900 uppercase dark:text-blue-400">Quarterly · Live data</p>
                            <p className="mt-1.5 text-lg font-semibold tracking-tight text-gray-900 group-hover:text-blue-900 dark:text-gray-100 dark:group-hover:text-blue-400">
                                {bayAreaReportDocumentTitle(report)}
                            </p>
                            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                                {bayAreaReportDescription(report)}
                            </p>
                        </div>
                        <ArrowRight className="mt-1 size-4 shrink-0 text-gray-400/70 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-900 dark:group-hover:text-blue-400" />
                    </Link>
                </div>
            </section>

            <section>
                <h2 className="mb-3 text-sm font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">Live data pages</h2>
                <ul className="flex flex-wrap gap-2">
                    {DATA_PAGES.map((item) => {
                        const className =
                            "inline-flex items-center gap-1 rounded-full border border-gray-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-900 transition-colors hover:border-blue-900/40 hover:text-blue-900 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-100 dark:hover:border-blue-400/40 dark:hover:text-blue-400";
                        return (
                            <li key={item.href}>
                                {item.external ? (
                                    <a href={item.href} className={className}>
                                        {item.label}
                                        <ArrowUpRight className="size-3.5" />
                                    </a>
                                ) : (
                                    <Link href={item.href} className={className}>
                                        {item.label}
                                    </Link>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>

            <MarketIcpCta placeLabel="the Bay Area" audience="research_hub" />
        </MarketPageShell>
    );
}
