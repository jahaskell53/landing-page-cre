/**
 * High-intent workflow landing pages (`/rent-comps`).
 *
 * Intentionally targets non-geo ICP search terms ("multifamily rent comps")
 * in titles and H1s while clearly stating live San Francisco Bay Area coverage
 * in the body copy.
 */
import type { PreviewPanelId } from "@/app/welcome/preview-app-shell";
import type { AudienceFaq, ShowcaseStep } from "./audience-pages";
import type { HeroCopy } from "./hero-copy";
import { ORGANIZATION_ID, SITE_ORIGIN, WEBSITE_ID } from "./organization";
import { canonicalUrl, ORGANIZATION_NAME } from "./seo";

export const WORKFLOW_SLUGS = ["rent-comps"] as const;
export type WorkflowSlug = (typeof WORKFLOW_SLUGS)[number];

export type ComparisonRow = {
    dimension: string;
    openMidmarket: string;
    incumbent: string;
};

export type DeliverableItem = {
    title: string;
    body: string;
};

export type WorkflowPageConfig = {
    slug: WorkflowSlug;
    /** Short nav / breadcrumb label. */
    label: string;
    seo: {
        title: string;
        description: string;
    };
    hero: HeroCopy;
    coverageNote: string;
    showcase: {
        eyebrow: string;
        heading: string;
        steps: readonly ShowcaseStep[];
    };
    deliverables?: {
        eyebrow: string;
        heading: string;
        subtitle: string;
        items: readonly DeliverableItem[];
    };
    comparison?: {
        eyebrow: string;
        heading: string;
        subtitle: string;
        incumbentName: string;
        rows: readonly ComparisonRow[];
        honestNote: string;
    };
    appPreview: {
        panel: PreviewPanelId;
        browserUrl: string;
        heading: string;
        subtitle: string;
    };
    faqs: readonly AudienceFaq[];
    footerCta: {
        leadLine: string;
        brandPrefix: string;
    };
};

export const WORKFLOW_PAGES: Record<WorkflowSlug, WorkflowPageConfig> = {
    "rent-comps": {
        slug: "rent-comps",
        label: "Multifamily rent comps",
        seo: {
            title: "Multifamily Rent Comps & Rent Survey Software | OpenMidmarket",
            description:
                "Pull photo-scored multifamily rent comps and build apartment rent surveys in seconds. Compare condition, finishes, amenities, and export to Excel or PDF.",
        },
        hero: {
            lines: ["Multifamily rent comps scored by photos, not guesswork."],
            accent: "scored by photos",
            subtitle:
                "Drop in any apartment address to pull the top comparable units ranked on interior condition, finish quality, amenities, and block-level location, then export a client-ready rent survey in seconds.",
            italic: ["client-ready rent survey"],
        },
        coverageNote: "Live coverage across 580,000+ cleaned rental listings in the San Francisco Bay Area (SF, East Bay, Peninsula, and South Bay).",
        showcase: {
            eyebrow: "MULTIFAMILY RENT SURVEY WORKFLOW",
            heading: "From subject address to defensible rent survey",
            steps: [
                {
                    feature: "Photo-scored comps",
                    title: "Rank nearby apartment comps by actual interior condition and finishes",
                    body: "Stop opening 30 browser tabs to tell a renovated 1BR apart from an original-condition unit. Every comp is graded on condition, finish quality, amenities, and micro-location with photos attached.",
                    url: "app.openmidmarket.com/analytics/rent-comps",
                    mockup: "rent-comps",
                },
                {
                    feature: "Submarket trends",
                    title: "Pair building comps with weekly neighborhood rent curves",
                    body: "Check whether studio, 1BR, and 2BR asking rents in the surrounding neighborhood are accelerating or softening before you finalize pro-forma rent assumptions.",
                    url: "app.openmidmarket.com/analytics/rent-trends",
                    mockup: "market-trends",
                },
                {
                    feature: "Rent upside",
                    title: "Turn comp spreads into underwriting conviction and owner pitches",
                    body: "Compare in-place rent rolls against vetted market rent estimates to quantify real loss-to-lease and value-add renovation upside across 5 to 100+ unit buildings.",
                    url: "app.openmidmarket.com/alerts",
                    mockup: "investor-alerts",
                },
            ],
        },
        deliverables: {
            eyebrow: "WHAT EVERY RENT SURVEY INCLUDES",
            heading: "Built for real underwriting workfiles and owner decks",
            subtitle: "Every search exports cleanly to Excel (.xlsx) and PDF with zero manual copy-pasting.",
            items: [
                {
                    title: "Standardized condition & quality grades",
                    body: "Transparent C/Q-style interior condition and finish-quality scores backed by written photo rationales you can audit immediately.",
                },
                {
                    title: "Inline cover photos in Excel & PDF",
                    body: "Export formatted rent comp tables with embedded listing thumbnails, addresses, distances, unit specs, and $/sqft ready for marketing comps, pro formas, and IC memos.",
                },
                {
                    title: "Block-level location ranking",
                    body: "Account for street-by-street desirability instead of blindly averaging listings inside a wide radius.",
                },
                {
                    title: "Deduplicated unit history",
                    body: "Reposted listings are deduplicated per unit so asking medians and comp sets stay clean and unskewed.",
                },
            ],
        },
        appPreview: {
            panel: "rent-comps",
            browserUrl: "app.openmidmarket.com/analytics/rent-comps",
            heading: "See the rent comps workspace",
            subtitle: "Inspect side-by-side unit specs, photo grades, distances, and market rent ranges in one view.",
        },
        faqs: [
            {
                question: "How is OpenMidmarket different from generic rent-estimate websites?",
                answer: "Consumer rent tools average raw listings in a radius without distinguishing a gut-renovated unit with in-unit laundry from an untouched 1960s apartment. OpenMidmarket grades listing photos on interior condition, finishes, amenities, and block-level location so brokers and investors get an auditable comp set.",
            },
            {
                question: "Can I export multifamily rent comps to Excel and PDF?",
                answer: "Yes. Every rent comp run exports directly to structured Excel (.xlsx) workbooks with embedded cover photo thumbnails and clean PDF rent surveys ready to drop into marketing comps, pro formas, lender packages, or investment committee memos.",
            },
            {
                question: "Which markets are covered today?",
                answer: "OpenMidmarket currently provides deep mid-market multifamily coverage across the San Francisco Bay Area, including San Francisco, Oakland, Berkeley, San Jose, San Mateo, Redwood City, Palo Alto, Mountain View, Sunnyvale, and surrounding Peninsula, East Bay, and South Bay cities.",
            },
            {
                question: "What apartment building sizes is this built for?",
                answer: "OpenMidmarket is purpose-built for mid-market 5 to 100+ unit multifamily properties, the exact segment where institutional tools often have thin coverage or enterprise-only pricing.",
            },
        ],
        footerCta: {
            leadLine: "Pull better rent comps",
            brandPrefix: "with",
        },
    },
};

export const WORKFLOW_PAGE_LIST: readonly WorkflowPageConfig[] = WORKFLOW_SLUGS.map((slug) => WORKFLOW_PAGES[slug]);

export function workflowPageJsonLd(page: WorkflowPageConfig): Record<string, unknown> {
    const url = canonicalUrl(`/${page.slug}`);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${url}#webpage`,
                url,
                name: page.seo.title,
                description: page.seo.description,
                isPartOf: { "@id": WEBSITE_ID },
                publisher: { "@id": ORGANIZATION_ID },
            },
            {
                "@type": "SoftwareApplication",
                "@id": `${SITE_ORIGIN}/#application`,
                name: ORGANIZATION_NAME,
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                url: SITE_ORIGIN,
                description: page.seo.description,
                publisher: { "@id": ORGANIZATION_ID },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: ORGANIZATION_NAME, item: `${SITE_ORIGIN}/` },
                    { "@type": "ListItem", position: 2, name: page.label, item: url },
                ],
            },
            {
                "@type": "FAQPage",
                url,
                mainEntity: page.faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.question,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: faq.answer,
                    },
                })),
            },
        ],
    };
}
