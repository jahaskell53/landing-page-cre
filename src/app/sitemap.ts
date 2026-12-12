import type { MetadataRoute } from "next";
import { AUDIENCE_SLUGS } from "@/lib/audience-pages";
import { MARKET_SLUGS, marketPath } from "@/lib/markets/catalog";
import { BAY_AREA_REPORT_PATH, RESEARCH_HUB_PATH } from "@/lib/research/bay-area-report";
import { MONTHLY_NOV_2026_PATH } from "@/lib/research/monthly-november-2026";
import { SITE_ORIGIN } from "@/lib/organization";
import { WORKFLOW_SLUGS } from "@/lib/workflow-pages";

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date();
    const workflowEntries: MetadataRoute.Sitemap = WORKFLOW_SLUGS.map((slug) => ({
        url: `${SITE_ORIGIN}/${slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.9,
    }));
    const marketEntries: MetadataRoute.Sitemap = MARKET_SLUGS.map((slug) => ({
        url: `${SITE_ORIGIN}${marketPath(slug)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.85,
    }));
    const audienceEntries: MetadataRoute.Sitemap = AUDIENCE_SLUGS.map((slug) => ({
        url: `${SITE_ORIGIN}/${slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: slug === "brokers" || slug === "investors" ? 0.9 : 0.75,
    }));

    return [
        {
            url: `${SITE_ORIGIN}/`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 1,
        },
        ...workflowEntries,
        {
            url: `${SITE_ORIGIN}/markets`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.9,
        },
        ...marketEntries,
        {
            url: `${SITE_ORIGIN}${RESEARCH_HUB_PATH}`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${SITE_ORIGIN}${MONTHLY_NOV_2026_PATH}`,
            lastModified: new Date("2026-12-11"),
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${SITE_ORIGIN}${BAY_AREA_REPORT_PATH}`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.9,
        },
        ...audienceEntries,
        {
            url: `${SITE_ORIGIN}/privacy`,
            lastModified: new Date("2026-10-19"),
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: `${SITE_ORIGIN}/terms`,
            lastModified: new Date("2026-10-19"),
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: `${SITE_ORIGIN}/sms-opt-in`,
            lastModified: new Date("2026-10-24"),
            changeFrequency: "yearly",
            priority: 0.3,
        },
    ];
}
