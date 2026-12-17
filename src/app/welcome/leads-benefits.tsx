"use client";

import {
    ArrowDownUp,
    ArrowUpRight,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    Download,
    ExternalLink,
    FileSpreadsheet,
    FileText,
    Home,
    LayoutGrid,
    Link2,
    ListFilter,
    MapPin,
    Rows3,
    Table2,
    Users,
    X,
} from "lucide-react";
import Image from "next/image";
import { type KeyboardEvent, type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ShowcaseMockupId, ShowcaseStep } from "@/lib/audience-pages";
import { cn } from "@/lib/utils";
import { BrowserWindow } from "./browser-window";
import { ShowcaseRentTrendsCard } from "./rent-trends-preview";
import { SignupCtaButton } from "./signup-cta";

// Stripe Checkout-style scrollytelling: copy scrolls on the left while a sticky
// mockup on the right swaps to match the step crossing the middle of the
// viewport. Below `lg` each mockup renders inline under its step instead.
// Mockups mirror the real app screens (same tables, controls, and copy) so they
// read as product screenshots, not illustrations.

type Benefit = {
    feature: string;
    title: string;
    body: string;
    url: string;
    Mockup: React.ComponentType;
};

const SHOWCASE_MOCKUPS: Record<ShowcaseMockupId, React.ComponentType> = {
    "rent-comps": RentCompsMockup,
    "market-trends": MarketUpdateMockup,
    "sales-listing": SalesListingModalMockup,
    "broker-alerts": BrokerListingAlertsMockup,
    "investor-alerts": InvestorDealAlertsMockup,
};

const LEADS_BENEFITS: readonly Benefit[] = [
    {
        feature: "Rent comps",
        title: "Open the conversation with vetted rent comps for their building",
        body: "Enter an address to pull nearby comps ranked by condition, quality, amenities, and location, plus a market rent estimate and a Comps PDF.",
        url: "app.openmidmarket.com/analytics/rent-comps",
        Mockup: RentCompsMockup,
    },
    {
        feature: "Sales listings",
        title: "Size up any active listing in one view",
        body: "Open any Bay Area multifamily listing to see asking price, price per door, cap rate, NOI, broker contacts, and the Offering Memorandum, then check rent upside in one click.",
        url: "app.openmidmarket.com/analytics/listings?listing=441-s-5th-st",
        Mockup: SalesListingModalMockup,
    },
    {
        feature: "Rent charts",
        title: "Stay top of mind with market updates",
        body: "Send rent trends by area and comps in PDF or Excel, or pull them up on a live client call.",
        url: "app.openmidmarket.com/analytics/rent-trends",
        Mockup: MarketUpdateMockup,
    },
];

const INVESTOR_BENEFITS: readonly Benefit[] = [
    {
        feature: "Rent comps",
        title: "Know the true rent upside before you buy",
        body: "Drop in any address to search 580,000+ rent comps and get an instant market rent estimate, with the top 5 comps scored on condition, finishes, amenities, and block-level location.",
        url: "app.openmidmarket.com/analytics/rent-comps",
        Mockup: RentCompsMockup,
    },
    {
        feature: "Market trends",
        title: "Back every IC memo with live submarket data",
        body: "Track rent growth, concessions, and comp velocity across neighborhoods, then export clean PDF or Excel decks straight into your underwriting and LP updates.",
        url: "app.openmidmarket.com/analytics/rent-trends",
        Mockup: MarketUpdateMockup,
    },
    {
        feature: "Deal alerts",
        title: "See mispriced deals before the market does",
        body: "Agents monitor your target submarkets 24/7 for new listings and price cuts matching your exact buy box, from unit count and vintage to basis and rent-upside spread, so you can underwrite and offer first.",
        url: "app.openmidmarket.com/alerts",
        Mockup: InvestorDealAlertsMockup,
    },
];

const PANEL = "rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800";

export function LeadsBenefits() {
    return (
        <BenefitsShowcase
            eyebrow="FOR CRE BROKERS"
            heading="From first call to closed deal"
            benefits={LEADS_BENEFITS}
        />
    );
}

export function InvestorBenefits() {
    return (
        <BenefitsShowcase
            eyebrow="FOR CRE INVESTORS"
            heading="From first look to closed acquisition"
            benefits={INVESTOR_BENEFITS}
        />
    );
}

export function AudienceBenefitsShowcase({
    eyebrow,
    heading,
    steps,
    audience,
}: {
    eyebrow: string;
    heading: string;
    steps: readonly ShowcaseStep[];
    audience?: string;
}) {
    const benefits: Benefit[] = steps.map((step) => ({
        feature: step.feature,
        title: step.title,
        body: step.body,
        url: step.url,
        Mockup: SHOWCASE_MOCKUPS[step.mockup],
    }));
    return <BenefitsShowcase eyebrow={eyebrow} heading={heading} benefits={benefits} audience={audience} />;
}

function BenefitsShowcase({
    eyebrow,
    heading,
    benefits,
    audience,
}: {
    eyebrow: string;
    heading: string;
    benefits: readonly Benefit[];
    audience?: string;
}) {
    const [active, setActive] = useState(0);
    const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const update = () => {
            const mid = window.innerHeight / 2;
            let next = 0;
            stepRefs.current.forEach((el, i) => {
                if (el && el.getBoundingClientRect().top <= mid) next = i;
            });
            setActive(next);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <section className="bg-white dark:bg-gray-950">
            <div className="mx-auto max-w-6xl px-4 py-32 sm:px-6 lg:px-8">
                <p className="text-sm font-semibold tracking-[0.08em] text-blue-900 uppercase dark:text-blue-400">{eyebrow}</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl dark:text-gray-100">{heading}</h2>

                <div className="mt-12 lg:mt-0 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
                    <div>
                        {benefits.map((item, i) => (
                            <div
                                key={item.title}
                                ref={(el) => {
                                    stepRefs.current[i] = el;
                                }}
                                className="pb-20 last:pb-0 lg:flex lg:min-h-[85vh] lg:flex-col lg:justify-center lg:pb-0"
                            >
                                <div className={cn("transition-opacity duration-500", active !== i && "lg:opacity-30")}>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{item.feature}</p>
                                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">{item.title}</h3>
                                    <p className="mt-3 text-lg leading-relaxed text-gray-600 dark:text-gray-400">{item.body}</p>
                                </div>

                                <div className="mt-8 lg:hidden">
                                    <MockupFrame item={item} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="hidden lg:block">
                        <div className="sticky top-[calc(50vh-19.5rem)] h-[39rem]">
                            {benefits.map((item, i) => (
                                <div
                                    key={item.title}
                                    aria-hidden={active !== i}
                                    className={cn(
                                        "absolute inset-0 flex items-center transition-all duration-500 ease-out",
                                        active === i ? "translate-y-0 opacity-100" : "pointer-events-none opacity-0",
                                        active < i && "translate-y-6",
                                        active > i && "-translate-y-6",
                                    )}
                                >
                                    <MockupFrame item={item} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-20 flex justify-center">
                    <SignupCtaButton trackingLocation="value_pillars_get_started" audience={audience} />
                </div>
            </div>
        </section>
    );
}

function MockupFrame({ item }: { item: Benefit }) {
    return (
        <BrowserWindow url={item.url} className="flex max-h-full w-full flex-col">
            <div className="flex min-h-0 flex-1 flex-col bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
                <item.Mockup />
            </div>
        </BrowserWindow>
    );
}

/* 1. Rent comps: matches app/src/app/(app)/analytics/rent-comps/ CompsResultsPanel + CompsResultsCards */

type GradeRowItem = {
    label: string;
    value: string;
    rationale: string;
};

const COMP_CARDS: readonly {
    rank: number;
    address: string;
    city: string;
    rent: string;
    specs: string;
    grades: readonly GradeRowItem[];
    lead: string;
    why: string;
    photos: readonly string[];
}[] = [
    {
        rank: 1,
        address: "3081 N Main St",
        city: "Walnut Creek, CA",
        rent: "$2,129",
        specs: "1 bd · 1.0 ba · 654 sf · 0.0 mi",
        grades: [
            {
                label: "Condition",
                value: "4 / 6 ★",
                rationale:
                    "Interiors fully renovated (new kitchens, baths, LVP flooring, paint, mini-splits) in an older low-rise building; exterior siding/carport and site are older but maintained. Renovation appears unit-level rather than full to-the-studs building rebuild, so C3 rather than C2.",
            },
            {
                label: "Quality",
                value: "3 / 6 ★",
                rationale:
                    "Standard garden-style apartment plans, simple rectangular massing; interiors use widely available standard-grade finishes with some upgraded touches (quartz counters, barn door).",
            },
            {
                label: "Amenities",
                value: "3 / 5 ★",
                rationale:
                    "The unit has a wall-mounted AC and a modern kitchen, but the listing provides no evidence of laundry, parking, or shared amenities.",
            },
            {
                label: "Location",
                value: "3 / 41",
                rationale: "Next door on N Main St, walkable to Pleasant Hill BART, Iron Horse Trail, and Treat Blvd retail.",
            },
        ],
        lead: "Same street, 1 bed / 1 bath, 654 sf vs. 658 sf.",
        why: " Renovated kitchen and bath with plank flooring, and a similar garden-style building. Lists at $2,129, and its mini-split heating and cooling is a modest edge over the subject.",
        photos: [
            "/mockups/rent-comps/el-camino-1.webp",
            "/mockups/rent-comps/el-camino-2.webp",
            "/mockups/rent-comps/el-camino-3.webp",
            "/mockups/rent-comps/el-camino-4.webp",
            "/mockups/rent-comps/el-camino-5.webp",
            "/mockups/rent-comps/el-camino-6.webp",
        ],
    },
    {
        rank: 2,
        address: "1445 Treat Blvd",
        city: "Walnut Creek, CA",
        rent: "$2,088",
        specs: "1 bd · 1.0 ba · 730 sf · 0.5 mi",
        grades: [
            {
                label: "Condition",
                value: "4 / 6 ★",
                rationale:
                    "Older garden-style complex, well maintained; some units show renovated kitchens/baths (white shaker cabinets, quartz, stainless) while other photos show dated laminate counters and oak-trim vanities. Overall well-kept with partial updating.",
            },
            {
                label: "Quality",
                value: "3 / 6 ★",
                rationale:
                    "Standard-plan garden apartments, widely available finishes; amenities (pools, fitness) typical. Mix of standard and economy elements.",
            },
            {
                label: "Amenities",
                value: "3 / 5 ★",
                rationale:
                    "The photo shows a modern kitchen with a dishwasher, plus in-unit washer/dryer and community pools listed in the garden complex.",
            },
            {
                label: "Location",
                value: "5 / 41",
                rationale: "Treat Blvd corridor half a mile from N Main St with quick access to Pleasant Hill BART and grocery.",
            },
        ],
        lead: "1 bed / 1 bath, 730 sf vs. 658 sf",
        why: " in a nearby garden community. Renovated white shaker kitchen with stainless appliances looks much like the subject's. Adds in-unit washer/dryer and pools. Lists at $2,088.",
        photos: [
            "/mockups/rent-comps/oak-rwc-1.webp",
            "/mockups/rent-comps/oak-rwc-2.webp",
            "/mockups/rent-comps/oak-rwc-3.webp",
            "/mockups/rent-comps/oak-rwc-4.webp",
            "/mockups/rent-comps/oak-rwc-5.webp",
            "/mockups/rent-comps/oak-rwc-6.webp",
        ],
    },
    {
        rank: 3,
        address: "1478 Pico Ct",
        city: "Walnut Creek, CA",
        rent: "$2,299",
        specs: "1 bd · 1.0 ba · 650 sf · 1.4 mi",
        grades: [
            {
                label: "Condition",
                value: "4 / 6 ★",
                rationale:
                    "Renovated kitchens (shaker cabinets, quartz-look counters, stainless appliances) and updated bath vanity in an older garden-style complex; well maintained with minimal wear. Update is partial, not full to-the-studs, so C3 rather than C2.",
            },
            {
                label: "Quality",
                value: "3 / 6 ★",
                rationale:
                    "Standard-plan multifamily building with standard-grade materials and modest upgrades; no custom design complexity.",
            },
            {
                label: "Amenities",
                value: "3 / 5 ★",
                rationale:
                    "The unit has in-home washer and dryer and central air conditioning, but the listing provides no evidence of covered parking or shared amenities.",
            },
            {
                label: "Location",
                value: "7 / 41",
                rationale: "Quiet Pico Ct cul-de-sac pocket near Larkey Park and I-680 access.",
            },
        ],
        lead: "1 bed / 1 bath, 650 sf, nearly identical size.",
        why: " Freshly renovated with shaker cabinets, stainless appliances and plank flooring. Includes in-home washer/dryer. Lists at $2,299, and the extra amenities place it above the subject.",
        photos: [
            "/mockups/rent-comps/oak-rwc-4.webp",
            "/mockups/rent-comps/el-camino-3.webp",
            "/mockups/rent-comps/oak-rwc-2.webp",
            "/mockups/rent-comps/el-camino-5.webp",
            "/mockups/rent-comps/oak-rwc-5.webp",
            "/mockups/rent-comps/el-camino-6.webp",
        ],
    },
    {
        rank: 4,
        address: "1601 Sunnyvale Ave",
        city: "Walnut Creek, CA",
        rent: "$1,995",
        specs: "1 bd · 1.0 ba · 750 sf · 0.2 mi",
        grades: [
            {
                label: "Condition",
                value: "4 / 6 ★",
                rationale:
                    "Older garden-style complex with updated interiors: refreshed gray kitchen cabinets, stainless/newer appliances, remodeled baths, newer LVP flooring and crown moulding. Exterior dated but maintained. Partial-update level fits C3.",
            },
            {
                label: "Quality",
                value: "3 / 6 ★",
                rationale:
                    "Standard-plan multifamily with widely available, standard-grade materials; laminate counters, stock cabinetry, wall AC units, flat ceilings.",
            },
            {
                label: "Amenities",
                value: "3 / 5 ★",
                rationale:
                    "The listing offers on-site shared laundry, parking close to the apartments, and a community pool, but does not specify in-unit laundry or AC.",
            },
            {
                label: "Location",
                value: "6 / 41",
                rationale: "Residential Sunnyvale Ave block 0.2 mi off N Main St, near Iron Horse Trail and BART.",
            },
        ],
        lead: "1 bed / 1 bath, 750 sf, about 90 sf larger.",
        why: " Updated kitchen, remodeled bath and plank flooring, with a pool on site. Laundry is shared and the building is more basic. Lists at $1,995.",
        photos: [
            "/mockups/rent-comps/el-camino-2.webp",
            "/mockups/rent-comps/oak-rwc-3.webp",
            "/mockups/rent-comps/el-camino-4.webp",
            "/mockups/rent-comps/oak-rwc-6.webp",
            "/mockups/rent-comps/el-camino-1.webp",
            "/mockups/rent-comps/oak-rwc-1.webp",
        ],
    },
    {
        rank: 5,
        address: "1476 Pico Ct",
        city: "Walnut Creek, CA",
        rent: "$2,325",
        specs: "1 bd · 1.0 ba · 650 sf · 1.4 mi",
        grades: [
            {
                label: "Condition",
                value: "4 / 6 ★",
                rationale:
                    "Renovated interior: new shaker cabinets, quartz counters, stainless appliances, new LVP flooring, fresh paint. Older shell retained (dated tub surround, worn carpet in bedroom, weathered balcony deck), so gut-remodel C2 not supported.",
            },
            {
                label: "Quality",
                value: "3 / 6 ★",
                rationale:
                    "Standard multifamily plan with builder-grade finishes upgraded modestly; wainscoting, crown moulding and quartz counters are pleasant but materials remain widely available standard grade.",
            },
            {
                label: "Amenities",
                value: "3 / 5 ★",
                rationale:
                    "The unit has in-home laundry and wall-unit cooling, plus a community pool and detached parking, though its wall-furnace heat and lack of higher-end shared services keep it at standard modernized.",
            },
            {
                label: "Location",
                value: "8 / 41",
                rationale: "Quiet Pico Ct cul-de-sac pocket near Larkey Park and freeway access.",
            },
        ],
        lead: "1 bed / 1 bath, 650 sf.",
        why: " Renovated kitchen with quartz counters, stainless appliances and plank floors, and in-home washer/dryer. Lists at $2,325, at the top of the group. Its older tub surround and worn bedroom carpet limit the premium.",
        photos: [
            "/mockups/rent-comps/oak-rwc-2.webp",
            "/mockups/rent-comps/el-camino-5.webp",
            "/mockups/rent-comps/oak-rwc-5.webp",
            "/mockups/rent-comps/el-camino-6.webp",
            "/mockups/rent-comps/oak-rwc-1.webp",
            "/mockups/rent-comps/el-camino-1.webp",
        ],
    },
];

const SUBJECT_PHOTOS = [
    "/mockups/rent-comps/subject-1.webp",
    "/mockups/rent-comps/subject-2.webp",
    "/mockups/rent-comps/subject-3.webp",
    "/mockups/rent-comps/subject-4.webp",
    "/mockups/rent-comps/subject-5.webp",
    "/mockups/rent-comps/subject-6.webp",
] as const;

const SUBJECT_GRADES: readonly GradeRowItem[] = [
    {
        label: "Condition",
        value: "4 / 6 ★",
        rationale:
            "Older mid-century garden complex with renovated interiors: new shaker cabinets, quartz counters, stainless appliances, wood-style plank flooring. Exterior siding, stairs and windows are original but well maintained. Renovation of major components short of full-to-studs remodel supports C3.",
    },
    {
        label: "Quality",
        value: "3 / 6 ★",
        rationale:
            "Standard-plan two-story walk-up apartments, simple rectangular massing, standard-grade finishes and stock appliances/cabinetry; widely reproducible materials.",
    },
    {
        label: "Amenities",
        value: "3 / 5 ★",
        rationale: "Wall heat and window A/C, on-site shared laundry, covered parking, and community pool.",
    },
    {
        label: "Location",
        value: "4 / 41",
        rationale: "N Main St residential corridor minutes from Pleasant Hill BART, Iron Horse Trail, and downtown Walnut Creek.",
    },
];

const ESTIMATE_RANGE = "$2,000 - $2,100/mo";

const RENT_BREAKDOWN_ITEMS = [
    { label: "Renovated kitchen & flooring", detail: "quartz counters, plank floors", amount: "+$200", tone: "positive" as const },
    { label: "Wall heat & window A/C", detail: "vs. mini-split / central", amount: "-$50", tone: "negative" as const },
    { label: "N Main St location", detail: "#4 of 41 comps", amount: "+$50", tone: "positive" as const },
] as const;

function GradeRowWithTooltip({ item, subjectLabel }: { item: GradeRowItem; subjectLabel: string }) {
    const [open, setOpen] = useState(false);
    const pointerRef = useRef<{ type: string; wasOpen: boolean } | null>(null);

    return (
        <Tooltip open={open} onOpenChange={setOpen}>
            <TooltipTrigger asChild>
                <button
                    type="button"
                    aria-label={`${item.label} ${item.value} for ${subjectLabel}`}
                    className="group/grade inline-flex w-fit items-center gap-1.5 rounded-sm text-left leading-4 transition-colors hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:text-gray-100"
                    onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
                        pointerRef.current = { type: event.pointerType, wasOpen: open };
                    }}
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        const pointer = pointerRef.current;
                        pointerRef.current = null;
                        if (pointer?.type === "mouse") setOpen(true);
                        else setOpen(!(pointer ? pointer.wasOpen : open));
                    }}
                >
                    <span className="w-[62px] shrink-0 text-gray-500 underline decoration-current/40 decoration-dotted underline-offset-2 transition-colors group-hover/grade:text-gray-900 group-hover/grade:decoration-current dark:text-gray-400 dark:group-hover/grade:text-gray-100">
                        {item.label}
                    </span>
                    <span className="whitespace-nowrap underline decoration-current/40 decoration-dotted underline-offset-2 tabular-nums transition-colors group-hover/grade:decoration-current">
                        {item.value}
                    </span>
                </button>
            </TooltipTrigger>
            <TooltipContent
                side="top"
                sideOffset={4}
                className="max-w-xs !bg-white px-3 py-2 text-left text-xs leading-relaxed text-pretty !text-gray-900 shadow-md ring-1 ring-black/10 [&_svg]:!bg-white [&_svg]:!fill-white"
            >
                {item.rationale}
            </TooltipContent>
        </Tooltip>
    );
}

const GALLERY_NAV_BUTTON =
    "pointer-events-auto absolute top-1/2 z-20 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-sm ring-1 ring-gray-900/5 backdrop-blur-md transition-[background-color,transform,opacity] duration-200 hover:bg-white active:scale-95";

const GALLERY_NAV_REVEAL =
    "opacity-0 pointer-events-none group-hover/gallery:pointer-events-auto group-hover/gallery:opacity-100 group-focus-within/gallery:pointer-events-auto group-focus-within/gallery:opacity-100 group-hover/card:pointer-events-auto group-hover/card:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100";

function CompPhotoCarousel({
    photos,
    label,
    badge,
}: {
    photos: readonly string[];
    label: string;
    badge?: React.ReactNode;
}) {
    const [index, setIndex] = useState(0);
    const count = photos.length;
    const goPrev = () => setIndex((i) => (i === 0 ? count - 1 : i - 1));
    const goNext = () => setIndex((i) => (i === count - 1 ? 0 : i + 1));

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            event.stopPropagation();
            goPrev();
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            event.stopPropagation();
            goNext();
        }
    };

    const onArrow = (event: MouseEvent<HTMLButtonElement>, action: () => void) => {
        event.preventDefault();
        event.stopPropagation();
        action();
    };

    return (
        <div
            className="group/gallery relative isolate h-28 w-full shrink-0 overflow-hidden bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-gray-800"
            tabIndex={0}
            role="group"
            aria-label={`Photos of ${label}`}
            onKeyDown={onKeyDown}
        >
            <Image
                src={photos[index]}
                alt=""
                fill
                sizes="(min-width: 640px) 300px, 100vw"
                className="object-cover transition-transform duration-300 group-hover/card:scale-[1.03]"
            />
            {badge ? <div className="pointer-events-none absolute top-2 left-2 z-10">{badge}</div> : null}
            <button
                type="button"
                aria-label={`Previous photo for ${label}`}
                className={cn(GALLERY_NAV_BUTTON, GALLERY_NAV_REVEAL, "left-2 size-6")}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => onArrow(event, goPrev)}
            >
                <ChevronLeft className="size-3.5" />
            </button>
            <button
                type="button"
                aria-label={`Next photo for ${label}`}
                className={cn(GALLERY_NAV_BUTTON, GALLERY_NAV_REVEAL, "right-2 size-6")}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => onArrow(event, goNext)}
            >
                <ChevronRight className="size-3.5" />
            </button>
            <div className="pointer-events-none absolute right-2 bottom-2 z-10 rounded-full bg-gray-950/65 px-2 py-0.5 text-[10px] font-medium text-white tabular-nums backdrop-blur-md">
                {index + 1} / {count}
            </div>
        </div>
    );
}

function ShortlistRankBadge({ rank }: { rank: number }) {
    return (
        <span className="inline-flex shrink-0 items-center gap-2">
            <span className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-[4px] bg-gray-900 px-1 text-[11px] font-bold text-white tabular-nums dark:bg-gray-100 dark:text-gray-900">
                #{rank}
            </span>
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-gray-200 dark:bg-gray-600" />
        </span>
    );
}

function RentCompsMockup() {
    const [exportOpen, setExportOpen] = useState(false);

    return (
        <div className="h-[34.75rem] overflow-y-auto overscroll-contain bg-gray-50 p-3 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-[#14181e]">
                {/* CompsResultsPanel header */}
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-4 py-2.5 dark:border-white/10">
                    <h3 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-gray-50">41 comps found</h3>
                    <div className="relative flex items-center gap-1.5">
                        <button
                            type="button"
                            aria-expanded={exportOpen}
                            onClick={() => setExportOpen((v) => !v)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/15 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
                        >
                            <Download className="size-3.5" aria-hidden="true" />
                            Export
                            <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
                        </button>
                        {exportOpen ? (
                            <div
                                role="menu"
                                className="absolute top-full right-0 z-30 mt-1 w-44 rounded-lg border border-gray-200 bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-900"
                            >
                                {[
                                    { label: "Comps PDF", icon: FileText },
                                    { label: "Excel (.xlsx)", icon: FileSpreadsheet },
                                    { label: "Copy share link", icon: Link2 },
                                ].map(({ label, icon: Icon }) => (
                                    <button
                                        key={label}
                                        type="button"
                                        role="menuitem"
                                        onClick={() => setExportOpen(false)}
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/10"
                                    >
                                        <Icon className="size-3.5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                                        {label}
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>

                {/* CompShortlistNarrationCard (embedded) */}
                <div className="space-y-1.5 border-b border-gray-100 px-4 py-2.5 dark:border-white/10">
                    <p className="text-xl leading-tight font-bold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
                        {ESTIMATE_RANGE}
                    </p>
                    <details className="group border-y border-gray-100 py-1.5 dark:border-white/10">
                        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-gray-600 select-none hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100 [&::-webkit-details-marker]:hidden">
                            <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" aria-hidden="true" />
                            <span>Rent breakdown</span>
                        </summary>
                        <dl className="mt-2 space-y-1 text-xs">
                            <div className="flex items-baseline justify-between gap-2">
                                <dt className="truncate text-gray-600 dark:text-gray-300">
                                    <span className="font-medium text-gray-900 dark:text-gray-100">Base rent</span>
                                    <span className="ml-1.5 text-gray-500 dark:text-gray-400">1 bd · 1 ba · 658 sf · basic unit</span>
                                </dt>
                                <dd className="shrink-0 font-medium text-gray-900 tabular-nums dark:text-gray-100">$1,850</dd>
                            </div>
                            {RENT_BREAKDOWN_ITEMS.map((row) => (
                                <div key={row.label} className="flex items-baseline justify-between gap-2">
                                    <dt className="truncate text-gray-600 dark:text-gray-300">
                                        <span className="font-medium text-gray-800 dark:text-gray-200">{row.label}</span>
                                        <span className="ml-1.5 text-gray-500 dark:text-gray-400">{row.detail}</span>
                                    </dt>
                                    <dd
                                        className={cn(
                                            "shrink-0 font-medium tabular-nums",
                                            row.tone === "positive"
                                                ? "text-emerald-700 dark:text-emerald-400"
                                                : "text-amber-700 dark:text-amber-400",
                                        )}
                                    >
                                        {row.amount}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </details>
                    <p className="text-xs leading-relaxed text-pretty text-gray-700 dark:text-gray-200">
                        <strong className="font-semibold text-gray-900 dark:text-white">
                            Advertised base rent for a renovated 1 bed / 1 bath near N Main St
                        </strong>{" "}
                        (utilities and parking separate). Nearby renovated units ask{" "}
                        <strong className="font-semibold text-gray-900 dark:text-white">$2,000–$2,325</strong>, with the closest matches near{" "}
                        <strong className="font-semibold text-gray-900 dark:text-white">$2,100</strong> — placing this unit right in the middle given
                        its quartz kitchen and window A/C.
                    </p>
                </div>

                {/* CompsViewToolbar */}
                <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-2 dark:border-white/10">
                    <div className="inline-flex items-center rounded-lg bg-gray-100 p-0.5 text-[11px] font-medium dark:bg-white/5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-0.5 text-gray-900 shadow-2xs dark:bg-gray-800 dark:text-gray-50">
                            <LayoutGrid className="size-3" aria-hidden="true" />
                            Cards
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-gray-500 dark:text-gray-400">
                            <Rows3 className="size-3" aria-hidden="true" />
                            Feed
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-gray-500 dark:text-gray-400">
                            <Table2 className="size-3" aria-hidden="true" />
                            Table
                        </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-gray-600 dark:border-white/15 dark:bg-white/5 dark:text-gray-300">
                        <ListFilter className="size-3" aria-hidden="true" />
                        Filter
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-gray-600 dark:border-white/15 dark:bg-white/5 dark:text-gray-300">
                        <ArrowDownUp className="size-3" aria-hidden="true" />
                        Sort
                    </span>
                    <span className="inline-flex items-center rounded-full border border-blue-300 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-400/40 dark:bg-blue-500/15 dark:text-blue-300">
                        Top 5
                    </span>
                </div>

                {/* CompsResultsCards (2-column grid; Row 1 fits cleanly at rest, scroll inside window for #2–#5) */}
                <ul className="grid grid-cols-1 gap-4 p-3 sm:grid-cols-2">
                    {/* Subject card */}
                    <li className="group/card flex min-w-0 flex-col overflow-hidden rounded-xl border border-blue-200/80 bg-blue-50/60 shadow-2xs dark:border-blue-500/30 dark:bg-blue-500/10">
                        <CompPhotoCarousel
                            photos={SUBJECT_PHOTOS}
                            label="3065 N Main St"
                            badge={
                                <span className="rounded-full bg-blue-600/95 px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-sm">
                                    Subject
                                </span>
                            }
                        />
                        <div className="flex min-w-0 flex-1 flex-col p-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="truncate text-[13px] leading-tight font-semibold text-blue-950 dark:text-blue-100">
                                        3065 N Main St
                                    </p>
                                    <p className="mt-0.5 truncate text-[11px] text-blue-700/75 dark:text-blue-300/75">Walnut Creek, CA</p>
                                </div>
                                <p className="shrink-0 text-[13px] leading-tight font-semibold text-blue-950 tabular-nums dark:text-blue-100">
                                    $1,795
                                </p>
                            </div>
                            <div className="mt-2 flex flex-col items-start gap-0.5 text-[11px] text-blue-900/85 dark:text-blue-200/90">
                                {SUBJECT_GRADES.map((g) => (
                                    <GradeRowWithTooltip key={g.label} item={g} subjectLabel="3065 N Main St" />
                                ))}
                            </div>
                            <p className="mt-2 truncate text-[11px] text-blue-800/85 tabular-nums dark:text-blue-200/85">
                                1 bd · 1.0 ba · 658 sf · 0 mi
                            </p>
                        </div>
                    </li>

                    {/* Top 5 shortlist comp cards (#1–#5) */}
                    {COMP_CARDS.map((pick) => (
                        <li
                            key={pick.rank}
                            className="group/card flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-2xs transition-colors hover:bg-gray-50/60 dark:border-gray-700/80 dark:bg-gray-900/60 dark:hover:bg-white/[0.04]"
                        >
                            <CompPhotoCarousel photos={pick.photos} label={pick.address} />
                            <div className="flex min-w-0 flex-1 flex-col p-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <ShortlistRankBadge rank={pick.rank} />
                                            <p className="min-w-0 truncate text-[13px] leading-tight font-semibold text-gray-900 dark:text-gray-50">
                                                {pick.address}
                                            </p>
                                        </div>
                                        <p className="mt-0.5 truncate text-[11px] text-gray-500 dark:text-gray-400">{pick.city}</p>
                                    </div>
                                    <p className="shrink-0 text-[13px] leading-tight font-semibold text-gray-900 tabular-nums dark:text-gray-50">
                                        {pick.rent}
                                    </p>
                                </div>
                                <div className="mt-2 flex flex-col items-start gap-0.5 text-[11px] text-gray-600 dark:text-gray-300">
                                    {pick.grades.map((g) => (
                                        <GradeRowWithTooltip key={g.label} item={g} subjectLabel={pick.address} />
                                    ))}
                                </div>
                                <p className="mt-2 truncate text-[11px] text-gray-500 tabular-nums dark:text-gray-400">{pick.specs}</p>
                                <p className="mt-1.5 text-[11px] leading-relaxed text-pretty text-gray-600 dark:text-gray-300">
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">{pick.lead}</span>
                                    {pick.why}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

/* 2. Market updates: hero-style interactive rent chart */

function MarketUpdateMockup() {
    return <ShowcaseRentTrendsCard preset="sf-neighborhoods" />;
}

/* 3a. Sales listing detail modal: mirrors PropertyDetailModal + CrexiActiveListingDetail */

const SALES_MODAL_OVERVIEW = [
    { label: "Asking Price", value: "$4,150,000" },
    { label: "Units", value: "12" },
    { label: "Price / Door", value: "$346K" },
    { label: "Square Footage", value: "9,420 sq ft" },
    { label: "Year Built", value: "1957" },
] as const;

const SALES_MODAL_FINANCIALS = [
    { label: "Cap Rate", value: "5.40%" },
    { label: "Pro-Forma Cap Rate", value: "6.65%" },
    { label: "NOI", value: "$224,100" },
    { label: "Occupancy", value: "91.7%" },
    { label: "Price / Sq Ft", value: "$441" },
] as const;

function SalesListingModalMockup() {
    return (
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-gray-100 p-3 sm:p-4 dark:bg-gray-950">
            {/* Subtle dimmed listings-page backdrop so the foreground reads as a modal */}
            <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col opacity-40">
                <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900">
                    <span className="text-xs font-semibold text-gray-500">Sales Listings</span>
                    <div className="flex gap-1.5">
                        <span className="h-5 w-16 rounded-md bg-gray-200 dark:bg-gray-800" />
                        <span className="h-5 w-14 rounded-md bg-gray-200 dark:bg-gray-800" />
                    </div>
                </div>
                <div className="grid flex-1 grid-cols-12 gap-3 p-3">
                    <div className="col-span-5 space-y-2">
                        <div className="h-16 rounded-lg bg-white dark:bg-gray-900" />
                        <div className="h-16 rounded-lg bg-white dark:bg-gray-900" />
                        <div className="h-16 rounded-lg bg-white dark:bg-gray-900" />
                    </div>
                    <div className="col-span-7 rounded-lg bg-gray-200/80 dark:bg-gray-800/80" />
                </div>
            </div>
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gray-950/35 backdrop-blur-[1.5px]" />

            {/* Modal dialog */}
            <div className="relative z-10 flex w-full max-w-[34rem] flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-gray-50 text-gray-900 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                {/* Sticky modal header */}
                <div className="relative border-b border-gray-200/80 bg-white/95 px-4 py-3 pr-10 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/95">
                    <span
                        aria-hidden
                        className="absolute top-2.5 right-2.5 flex size-6 items-center justify-center rounded-md text-gray-400 dark:text-gray-500"
                    >
                        <X className="size-3.5" />
                    </span>

                    <div className="mb-1 flex items-center gap-1 text-[10px] font-medium text-gray-500 dark:text-gray-400">
                        <ExternalLink className="size-2.5" />
                        Open full page
                    </div>

                    <p className="text-sm font-semibold tracking-tight text-gray-900 sm:text-[15px] dark:text-gray-50">441 S. 5th Street</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <MapPin className="size-3 shrink-0" />
                        San Jose, CA · Downtown San Jose
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                            For Sale
                        </span>
                        <div className="rounded-md bg-gray-100 px-2 py-0.5 tabular-nums dark:bg-gray-800">
                            <span className="text-[11px] font-bold text-gray-900 dark:text-gray-100">5.40%</span>
                            <span className="ml-1 text-[10px] text-gray-500 dark:text-gray-400">Cap Rate</span>
                        </div>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-400">
                            Check rent upside
                            <ArrowUpRight className="size-3" />
                        </span>
                    </div>
                </div>

                {/* Modal body */}
                <div className="flex flex-col gap-2.5 p-3">
                    {/* Hero photo */}
                    <div className="relative h-28 w-full overflow-hidden rounded-xl bg-gray-200 shadow-xs sm:h-32 dark:bg-gray-800">
                        <Image
                            src="/mockups/veridian.jpg"
                            alt="441 S. 5th Street multifamily building"
                            fill
                            sizes="(min-width: 640px) 520px, 100vw"
                            className="object-cover"
                        />
                        <div className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-gray-950/65 px-2 py-0.5 text-[9px] font-medium text-white tabular-nums backdrop-blur-sm">
                            1 / 12
                        </div>
                    </div>

                    {/* Overview + Financials 2-column grid */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <section className={cn(PANEL, "p-3")}>
                            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-gray-900 dark:text-gray-100">
                                <Home className="size-3 text-gray-500 dark:text-gray-400" />
                                Overview
                            </p>
                            <dl className="space-y-1.5 text-[11px] tabular-nums">
                                {SALES_MODAL_OVERVIEW.map((row) => (
                                    <div key={row.label} className="flex justify-between gap-2">
                                        <dt className="text-gray-500 dark:text-gray-400">{row.label}</dt>
                                        <dd className="font-medium text-gray-900 dark:text-gray-100">{row.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>

                        <section className={cn(PANEL, "p-3")}>
                            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-gray-900 dark:text-gray-100">
                                <DollarSign className="size-3 text-gray-500 dark:text-gray-400" />
                                Financials &amp; Details
                            </p>
                            <dl className="space-y-1.5 text-[11px] tabular-nums">
                                {SALES_MODAL_FINANCIALS.map((row) => (
                                    <div key={row.label} className="flex justify-between gap-2">
                                        <dt className="text-gray-500 dark:text-gray-400">{row.label}</dt>
                                        <dd className="font-medium text-gray-900 dark:text-gray-100">{row.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    </div>

                    {/* Brokers + Offering Memorandum compact row */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <section className={cn(PANEL, "flex items-center justify-between gap-2 px-3 py-2")}>
                            <div className="min-w-0">
                                <p className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-500 dark:text-gray-400">
                                    <Users className="size-3" />
                                    Listing Brokers
                                </p>
                                <p className="mt-0.5 truncate text-[11px] font-medium text-gray-900 dark:text-gray-100">
                                    Marcus Chen · Bayline Realty
                                </p>
                            </div>
                        </section>

                        <section className={cn(PANEL, "flex items-center justify-between gap-2 px-3 py-2")}>
                            <div className="min-w-0">
                                <p className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-500 dark:text-gray-400">
                                    <FileText className="size-3" />
                                    Offering Memorandum
                                </p>
                                <p className="mt-0.5 truncate text-[11px] font-medium text-gray-900 dark:text-gray-100">19 pages · PDF attached</p>
                            </div>
                            <span className="shrink-0 rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
                                View OM
                            </span>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* 3b. Listing & deal alerts: sleek quiet-deal-brief layout (Figma 116:3447 for investors, 117:2 for brokers) */

const WATCH = ["San Jose", "$3M-$6M", "10-25 units", "Built 1950-1980"] as const;

type PropertyMetric = { label: string; value: string };

const BROKER_METRICS: readonly PropertyMetric[] = [
    { value: "$4.15M", label: "Asking" },
    { value: "12", label: "Units" },
    { value: "$346K", label: "Per door" },
    { value: "1957", label: "Built" },
];

const INVESTOR_METRICS: readonly PropertyMetric[] = [
    { value: "$4.15M", label: "Asking" },
    { value: "12", label: "Units" },
    { value: "5.4%", label: "Cap rate" },
    { value: "1957", label: "Built" },
];

const LIKELY_BUYERS = [
    {
        name: "Alder Street Capital LLC",
        reason: "Bought 385 S. 7th St (14 units, Jun 2026) and two more 1950s buildings within 1 mi",
    },
    {
        name: "Mendoza Family Trust",
        reason: "Owns 210 E. Reed St, 3 blocks away; added 10 units in Mar 2026",
    },
    {
        name: "Peninsula Housing Partners",
        reason: "4 San Jose purchases since 2021, all 10-25 units at $3M-$6M",
    },
] as const;

function ListingAlertsWorkspace({ metrics, children }: { metrics: readonly PropertyMetric[]; children: React.ReactNode }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden bg-white p-4 text-gray-900 sm:gap-5 sm:p-6 dark:bg-[#14181e] dark:text-[#f2f4f7]">
            <div className="flex items-center justify-between gap-3">
                <p className="text-base leading-[23px] font-semibold text-gray-900 dark:text-[#f2f4f7]">Listing alerts</p>
                <button
                    type="button"
                    className="rounded-[6px] border border-gray-200 px-2 py-1.5 text-xs leading-[17px] font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-[#343c47] dark:text-[#cfd5de] dark:hover:bg-white/5"
                >
                    Edit watch
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] leading-4 text-gray-500 dark:text-[#9aa3b0]">
                <span>Watching</span>
                {WATCH.map((item) => (
                    <span key={item}>{item}</span>
                ))}
            </div>

            <div className="h-px w-full shrink-0 bg-gray-200 dark:bg-[#2a3039]" />

            <div className="flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-3 text-[11px] leading-4">
                    <p className="font-medium text-gray-600 dark:text-[#abb5c2]">New listing fits your San Jose watch</p>
                    <p className="shrink-0 text-gray-400 dark:text-[#838e9d]">2m ago</p>
                </div>

                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3.5 gap-y-4 sm:grid-rows-[auto_1fr] sm:gap-x-[22px] sm:gap-y-3">
                    <div className="sm:row-span-2">
                        <OmCoverPreview />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1 sm:gap-1.5">
                        <p className="text-xl leading-7 font-semibold tracking-tight text-gray-900 sm:text-[26px] sm:leading-[34px] dark:text-[#f2f4f7]">
                            441 S. 5th Street
                        </p>
                        <p className="text-xs leading-[17px] text-gray-500 dark:text-[#9aa3b0]">San Jose, CA · listed by Bayline Realty</p>
                    </div>

                    <dl className="col-span-2 grid grid-cols-4 gap-3 tabular-nums sm:col-span-1 sm:col-start-2 sm:gap-4 sm:pt-1.5">
                        {metrics.map((metric) => (
                            <div key={metric.label} className="flex min-w-0 flex-col gap-0.5">
                                <dd className="text-base leading-6 font-medium text-gray-900 sm:text-lg sm:leading-[26px] dark:text-[#f2f4f7]">
                                    {metric.value}
                                </dd>
                                <dt className="text-[11px] leading-4 text-gray-500 dark:text-[#838e9d]">{metric.label}</dt>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>

            {children}
        </div>
    );
}

function BrokerListingAlertsMockup() {
    return (
        <ListingAlertsWorkspace metrics={BROKER_METRICS}>
            <div className="flex min-h-0 flex-col">
                <p className="pb-3 text-[13px] leading-[19px] font-medium text-gray-900 dark:text-[#f2f4f7]">Likely buyers</p>
                <ul className="divide-y divide-gray-200 border-t border-gray-200 dark:divide-[#2a3039] dark:border-[#2a3039]">
                    {LIKELY_BUYERS.map((buyer) => (
                        <li key={buyer.name} className="flex items-center justify-between gap-5 py-3">
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="truncate text-[13px] leading-[19px] font-medium text-gray-900 dark:text-[#e4e8ef]">{buyer.name}</p>
                                <p className="truncate text-[11px] leading-4 text-gray-500 dark:text-[#9aa3b0]">{buyer.reason}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                                <button
                                    type="button"
                                    aria-label={`Email ${buyer.name}`}
                                    className="flex size-8 items-center justify-center rounded-[6px] transition-colors hover:bg-gray-100 dark:hover:bg-white/5"
                                >
                                    <Image src="/mockups/icons/envelope.svg" alt="" width={17} height={13} className="opacity-80 dark:opacity-100" />
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Text ${buyer.name}`}
                                    className="flex size-8 items-center justify-center rounded-[6px] transition-colors hover:bg-gray-100 dark:hover:bg-white/5"
                                >
                                    <Image src="/mockups/icons/sms.svg" alt="" width={16} height={15} className="opacity-80 dark:opacity-100" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </ListingAlertsWorkspace>
    );
}

function InvestorDealAlertsMockup() {
    return (
        <ListingAlertsWorkspace metrics={INVESTOR_METRICS}>
            <div className="flex flex-col gap-3 rounded-[10px] border border-emerald-200 bg-emerald-50/70 px-[18px] py-4 dark:border-[#2a4038] dark:bg-[#172320]">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-xs leading-4 font-semibold text-emerald-950 dark:text-[#d5dfda]">Analysis</p>
                    <span className="rounded-[5px] bg-emerald-100 px-[9px] py-1 text-[11px] leading-4 font-medium text-emerald-800 dark:bg-[#233e31] dark:text-[#a9ddb9]">
                        Undervalued
                    </span>
                </div>
                <p className="text-[13px] leading-5 text-emerald-900 dark:text-[#d1dbd5]">
                    We think there is significant room to push rents, with in-place rents 27% below market rate and proximity to San Jose State driving strong rental demand.
                </p>
            </div>
        </ListingAlertsWorkspace>
    );
}

function OmCoverPreview() {
    return (
        <div className="flex shrink-0 flex-col items-center gap-1">
            <div className="relative h-20 w-28 overflow-hidden rounded-[6px] border border-gray-200 bg-white shadow-sm sm:h-[100px] sm:w-36 dark:border-[#61656c]">
                <Image
                    src="/mockups/veridian.jpg"
                    alt="Veridian on 5th offering memorandum cover"
                    fill
                    sizes="(min-width: 640px) 144px, 112px"
                    className="object-cover"
                />
            </div>
            <span className="flex items-center gap-1 text-[9px] text-gray-500">
                <FileText className="size-2.5" />
                OM · 19 pages
            </span>
        </div>
    );
}
