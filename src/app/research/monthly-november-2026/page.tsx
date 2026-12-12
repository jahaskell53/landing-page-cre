import type { Metadata } from "next";
import { SiteFooter } from "@/app/welcome/site-footer";
import { SiteHeader } from "@/app/welcome/site-header";
import {
    MONTHLY_NOV_2026_DESCRIPTION,
    MONTHLY_NOV_2026_PATH,
    MONTHLY_NOV_2026_TITLE,
    monthlyNov2026JsonLd,
} from "@/lib/research/monthly-november-2026";
import { buildPageMetadata } from "@/lib/seo";
import { MonthlyReportClient } from "./monthly-report-client";

export const metadata: Metadata = buildPageMetadata({
    title: `${MONTHLY_NOV_2026_TITLE} | OpenMidmarket`,
    description: MONTHLY_NOV_2026_DESCRIPTION,
    pathname: MONTHLY_NOV_2026_PATH,
    ogTitle: MONTHLY_NOV_2026_TITLE,
});

export default function MonthlyNovember2026ReportPage() {
    const jsonLd = monthlyNov2026JsonLd();
    return (
        <div className="min-h-dvh bg-gray-50/70 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <SiteHeader />
            <MonthlyReportClient />
            <SiteFooter />
        </div>
    );
}
