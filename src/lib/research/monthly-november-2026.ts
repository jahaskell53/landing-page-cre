/**
 * Verified November 2026 dataset and SEO metadata for the OpenMidmarket Monthly
 * Bay Area Mid-Market Multifamily Intelligence report (`/research/monthly-november-2026`).
 *
 * Rental figures come from OpenMidmarket's weekly non-REIT pure-apartment index
 * (Feb 16 – Nov 30, 2026), cross-checked against Crexi 2–50u unit-rent history
 * for Nov '25–Nov '26 YoY shifts. Closed sales cover deduplicated trailing 12
 * months (Dec 2025 – Nov 2026, excluding fractional SF TICs and the Nov 2
 * 48-building SF portfolio transfer) paired with live Nov 2026 LoopNet inventory.
 */
import { ORGANIZATION_ID, SITE_ORIGIN, WEBSITE_ID } from "@/lib/organization";
import { RESEARCH_HUB_PATH } from "@/lib/research/bay-area-report";
import { canonicalUrl, ORGANIZATION_NAME } from "@/lib/seo";

export const MONTHLY_NOV_2026_PATH = "/research/monthly-november-2026";
export const MONTHLY_NOV_2026_TITLE = "OpenMidmarket Monthly: SF & Bay Area Mid-Market Multifamily Intelligence — November 2026";
export const MONTHLY_NOV_2026_SHORT_TITLE = "SF & Bay Area Mid-Market Multifamily Intelligence — November 2026";
export const MONTHLY_NOV_2026_DESCRIPTION =
    "November 2026 Bay Area mid-market multifamily report covering 2–4 and 5–50 unit rents, supply, cap rates, GRM, active price cuts, commercial loan terms, WARN Act signals, and 2027 ballot/zoning deadlines across SF, San Mateo, Santa Clara, and Alameda Counties.";

export type CountyKey = "sf" | "sm" | "sc" | "al";

export type CountyMeta = {
    key: CountyKey;
    name: string;
    lightColor: string;
    darkColor: string;
};

export const MONTHS = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"] as const;
export const TOOLTIP_MONTHS = [
    "Feb 2026",
    "Mar 2026",
    "Apr 2026",
    "May 2026",
    "Jun 2026",
    "Jul 2026",
    "Aug 2026",
    "Sep 2026",
    "Oct 2026",
    "Nov 2026",
] as const;
export const VISIBLE_MONTH_INDICES = new Set([0, 2, 4, 6, 8, 9]);

export const CREXI_MONTHS = ["Nov ’25", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"] as const;
export const CREXI_TOOLTIP_MONTHS = [
    "Nov 2025",
    "Dec 2025",
    "Jan 2026",
    "Feb 2026",
    "Mar 2026",
    "Apr 2026",
    "May 2026",
    "Jun 2026",
    "Jul 2026",
    "Aug 2026",
    "Sep 2026",
    "Oct 2026",
    "Nov 2026",
] as const;
export const CREXI_VISIBLE_MONTH_INDICES = new Set([0, 2, 4, 6, 8, 10, 12]);

export const COUNTIES: readonly CountyMeta[] = [
    { key: "sf", name: "San Francisco", lightColor: "#0f1f4b", darkColor: "#60a5fa" },
    { key: "sm", name: "San Mateo", lightColor: "#0284c7", darkColor: "#38bdf8" },
    { key: "sc", name: "Santa Clara", lightColor: "#0d9488", darkColor: "#2dd4bf" },
    { key: "al", name: "Alameda", lightColor: "#d97706", darkColor: "#fbbf24" },
];

export const HERO_KPIS = [
    { label: "1BR Asking Rent", value: "$2,600", accent: false },
    { label: "2BR Asking Rent", value: "$3,200", accent: false },
    { label: "Cap Rate", value: "5.5%", accent: true },
    { label: "Active Units / wk", value: "2,400", accent: false },
] as const;

export const CREXI_RENT_YOY: Record<1 | 2, string> = {
    1: "Crexi 2–50u YoY (Nov ’25–Nov ’26): SF +26.9% · San Mateo +8.1% · Santa Clara +7.0% · Alameda +5.3%",
    2: "Crexi 2–50u YoY (Nov ’25–Nov ’26): SF +29.4% · San Mateo +14.6% · Santa Clara +1.6% · Alameda +4.3%",
};

export const BRIEF_SHIFTS = [
    {
        title: "SF rents hit a wall",
        body: "San Francisco 1BR asking rents stalled near $4,200 in November, and 32% of multi-week listings cut price.",
    },
    {
        title: "Outside SF, inventory drained fast",
        body: "Weekly 1BR supply fell 26%–28% since February across San Mateo, Santa Clara, and Alameda counties.",
    },
    {
        title: "Only Alameda clears above debt cost",
        body: "Alameda closed at a 6.8% cap rate—above the 6.45% agency loan rate. San Francisco, San Mateo, and Santa Clara all traded below debt cost.",
    },
    {
        title: "East Bay transfer taxes rise January 1",
        body: "Berkeley Measures W and X and Oakland Measure FF take effect January 1, raising transfer taxes and tightening rent rules.",
    },
    {
        title: "Peninsula rent control failed",
        body: "Redwood City voters rejected Measure E (53.7% No), keeping the Peninsula under California’s statewide AB 1482 cap.",
    },
] as const;

export const RENT_SERIES: Record<1 | 2, Record<CountyKey, readonly (number | null)[]>> = {
    1: {
        sf: [3295, 3350, 3500, 3650, 3795, 3995, 4100, null, 4200, 4195],
        sm: [2550, 2595, 2650, 2650, 2695, 2750, 2775, null, 2795, 2800],
        sc: [2375, 2395, 2395, 2400, 2425, 2500, 2500, null, 2595, 2525],
        al: [1995, 2000, 2000, 2050, 2095, 2095, 2118, null, 2150, 2150],
    },
    2: {
        sf: [4900, 4950, 4995, 5000, 5369, 5500, 6100, null, 6000, 5995],
        sm: [3500, 3500, 3500, 3545, 3650, 3682, 3850, null, 3850, 3800],
        sc: [2950, 2995, 2999, 3075, 3000, 3100, 3200, null, 3200, 3205],
        al: [2500, 2550, 2550, 2595, 2595, 2600, 2600, null, 2600, 2650],
    },
};

export const CREXI_RENT_SERIES: Record<1 | 2, Record<CountyKey, readonly (number | null)[]>> = {
    1: {
        sf: [3190, 3195, 3248, 3195, 3372, 3600, 3598, 3595, 3950, 4150, 4125, 4000, 4048],
        sm: [2495, 2450, 2395, 2450, 2498, 2500, 2497, 2600, 2700, 2750, 2695, 2722, 2698],
        sc: [2172, 2250, 2195, 2195, 2248, 2295, 2198, 2295, 2350, 2395, 2300, 2300, 2325],
        al: [1895, 1895, 1995, 1945, 1950, 1918, 1995, 1995, 1995, 1995, 1975, 1995, 1995],
    },
    2: {
        sf: [4250, 4200, 4222, 4422, 4295, 4595, 4600, 4548, 5272, 5495, 5400, 5595, 5500],
        sm: [3025, 3295, 3200, 3300, 3300, 3072, 3295, 3450, 3400, 3495, 3822, 3325, 3468],
        sc: [2750, 2722, 2750, 2750, 2892, 2795, 2895, 2795, 2795, 2992, 2898, 2795, 2795],
        al: [2395, 2485, 2400, 2495, 2595, 2495, 2495, 2695, 2595, 2550, 2595, 2500, 2499],
    },
};

export const INVENTORY_SERIES: Record<1 | 2, Record<CountyKey, readonly (number | null)[]>> = {
    1: {
        sf: [250, 250, 227, 193, 219, 231, 238, null, 271, 278],
        sm: [189, 171, 149, 154, 142, 138, 135, null, 121, 137],
        sc: [365, 334, 333, 335, 295, 270, 249, null, 258, 267],
        al: [576, 589, 566, 545, 518, 526, 525, null, 418, 426],
    },
    2: {
        sf: [183, 182, 169, 163, 162, 162, 169, null, 239, 245],
        sm: [145, 159, 131, 115, 111, 128, 125, null, 160, 161],
        sc: [402, 389, 370, 402, 399, 369, 340, null, 321, 326],
        al: [709, 654, 648, 660, 671, 648, 582, null, 505, 519],
    },
};

export const RENT_CUTS_SERIES: Record<CountyKey, readonly (number | null)[]> = {
    sf: [null, 12.0, 10.2, 11.3, 13.3, 14.7, 9.7, null, 23.3, 31.8],
    sm: [null, 9.6, 11.1, 12.1, 11.4, 10.7, 8.4, null, 10.8, 16.4],
    sc: [null, 11.4, 10.5, 11.8, 15.5, 11.6, 12.2, null, 10.1, 15.2],
    al: [null, 11.2, 11.7, 9.2, 13.3, 7.3, 7.0, null, 7.0, 14.0],
};

export const CONCESSIONS_SERIES: Record<1 | 2, Record<CountyKey, readonly (number | null)[]>> = {
    1: {
        sf: [1.1, 0.6, 1.0, 0.6, 0.6, 1.1, 1.3, null, 0.9, 1.4],
        sm: [3.1, 2.7, 4.2, 4.5, 3.6, 2.7, 1.4, null, 1.3, 1.0],
        sc: [7.0, 6.0, 4.8, 5.5, 3.9, 2.9, 1.7, null, 2.9, 3.7],
        al: [6.6, 6.1, 3.9, 4.1, 4.4, 4.6, 5.6, null, 5.1, 3.5],
    },
    2: {
        sf: [0.5, 0.5, 1.1, 1.2, 0.7, 1.3, 1.7, null, 1.0, 0.1],
        sm: [2.0, 3.3, 4.1, 2.7, 3.6, 1.7, 0.7, null, 2.5, 2.6],
        sc: [4.4, 4.4, 3.3, 4.3, 3.7, 3.6, 3.2, null, 2.9, 3.0],
        al: [7.1, 6.9, 5.6, 5.1, 4.3, 3.5, 3.0, null, 5.7, 4.7],
    },
};

export type MoverWindow = "mom" | "ytd";

export type CityMover = {
    city: string;
    rent: string;
    change: number;
    secondaryLabel: string;
    units: number;
};

export const CITY_MOVERS: Record<MoverWindow, Record<1 | 2, { rising: readonly CityMover[]; lagging: readonly CityMover[] }>> = {
    mom: {
        1: {
            rising: [
                { city: "Palo Alto", rent: "$3,400", change: 6.1, secondaryLabel: "YTD +8%", units: 52 },
                { city: "Burlingame", rent: "$2,900", change: 3.6, secondaryLabel: "YTD +6%", units: 31 },
                { city: "Berkeley", rent: "$2,400", change: 2.2, secondaryLabel: "YTD +4%", units: 134 },
            ],
            lagging: [
                { city: "Alameda", rent: "$2,200", change: -5.2, secondaryLabel: "YTD +4%", units: 45 },
                { city: "Sunnyvale", rent: "$2,500", change: -4.7, secondaryLabel: "YTD +7%", units: 65 },
                { city: "Emeryville", rent: "$2,400", change: -4.0, secondaryLabel: "YTD +14%", units: 42 },
            ],
        },
        2: {
            rising: [
                { city: "Palo Alto", rent: "$4,600", change: 4.5, secondaryLabel: "YTD +17%", units: 53 },
                { city: "Santa Clara", rent: "$3,500", change: 4.5, secondaryLabel: "YTD +17%", units: 54 },
                { city: "Fremont", rent: "$3,000", change: 2.7, secondaryLabel: "YTD +11%", units: 57 },
            ],
            lagging: [
                { city: "Daly City", rent: "$3,400", change: -6.9, secondaryLabel: "YTD +6%", units: 30 },
                { city: "Campbell", rent: "$3,000", change: -6.4, secondaryLabel: "YTD +5%", units: 36 },
                { city: "Redwood City", rent: "$4,000", change: -2.4, secondaryLabel: "YTD +8%", units: 47 },
            ],
        },
    },
    ytd: {
        1: {
            rising: [
                { city: "San Francisco", rent: "$4,200", change: 22.0, secondaryLabel: "Raw +27% · ±2%", units: 539 },
                { city: "San Mateo", rent: "$2,800", change: 14.8, secondaryLabel: "Raw +13% · ±3%", units: 56 },
                { city: "Mountain View", rent: "$2,800", change: 10.8, secondaryLabel: "Raw +21% · ±3%", units: 41 },
            ],
            lagging: [
                { city: "San Jose", rent: "$2,300", change: 1.9, secondaryLabel: "Raw +4% · ±2%", units: 191 },
                { city: "Hayward", rent: "$2,000", change: 2.5, secondaryLabel: "Raw +3% · ±6%", units: 42 },
                { city: "San Leandro", rent: "$2,000", change: 5.7, secondaryLabel: "Raw +5% · ±3%", units: 46 },
            ],
        },
        2: {
            rising: [
                { city: "San Francisco", rent: "$6,000", change: 17.7, secondaryLabel: "Raw +22% · ±2%", units: 487 },
                { city: "San Mateo", rent: "$3,900", change: 14.4, secondaryLabel: "Raw +7% · ±3%", units: 36 },
                { city: "Mountain View", rent: "$3,500", change: 9.1, secondaryLabel: "Raw +9% · ±4%", units: 45 },
            ],
            lagging: [
                { city: "Berkeley", rent: "$3,000", change: -0.5, secondaryLabel: "Raw +2% · ±2%", units: 104 },
                { city: "San Leandro", rent: "$2,500", change: 0.3, secondaryLabel: "Raw +2% · ±2%", units: 57 },
                { city: "San Jose", rent: "$3,000", change: 2.9, secondaryLabel: "Raw +7% · ±1%", units: 231 },
            ],
        },
    },
};

export const RENT_TAKEAWAYS = [
    {
        lead: "Price SF vacancies sharply.",
        body: "San Francisco 1BR rents stalled near $4,200 in November. Asking above that level in winter adds weeks of vacancy.",
    },
    {
        lead: "Watch price cuts, not free months.",
        body: "Only 1.4% of SF listings advertise free months, while 32% cut asking rent directly.",
    },
    {
        lead: "Hold firm on East Bay and Peninsula renewals.",
        body: "Weekly 1BR supply outside SF fell 26%–28% since February, giving landlords leverage to hold renewal rents.",
    },
] as const;

export type AssetTier = "5-50" | "2-4";

export type ClosedSalesRow = {
    county: string;
    cap: string;
    q3cap: string;
    ppu: string;
    ppsf: string;
    vol: string;
    dom: string;
};

export type ActiveSalesRow = {
    county: string;
    cap: string;
    grm: string;
    ppu: string;
    ppsf: string;
    active: string;
    cuts: string;
    avgCut: string;
    stale: string;
};

export const SALES_CLOSED: Record<AssetTier, readonly ClosedSalesRow[]> = {
    "5-50": [
        { county: "San Francisco", cap: "5.0%", q3cap: "4.8%", ppu: "$359k", ppsf: "$468", vol: "269", dom: "147d" },
        { county: "San Mateo", cap: "4.7%", q3cap: "4.3%", ppu: "$359k", ppsf: "$383", vol: "67", dom: "101d" },
        { county: "Santa Clara", cap: "5.1%", q3cap: "5.1%", ppu: "$292k", ppsf: "$478", vol: "112", dom: "97d" },
        { county: "Alameda", cap: "6.8%", q3cap: "7.3%", ppu: "$193k", ppsf: "$274", vol: "209", dom: "146d" },
    ],
    "2-4": [
        { county: "San Francisco", cap: "5.2%", q3cap: "4.5%", ppu: "$743k", ppsf: "$611", vol: "865", dom: "90d" },
        { county: "San Mateo", cap: "3.8%", q3cap: "4.2%", ppu: "$656k", ppsf: "$585", vol: "116", dom: "82d" },
        { county: "Santa Clara", cap: "4.3%", q3cap: "4.3%", ppu: "$610k", ppsf: "$675", vol: "349", dom: "110d" },
        { county: "Alameda", cap: "5.7%", q3cap: "6.4%", ppu: "$330k", ppsf: "$358", vol: "649", dom: "124d" },
    ],
};

export const SALES_ACTIVE: Record<AssetTier, readonly ActiveSalesRow[]> = {
    "5-50": [
        { county: "San Francisco", cap: "5.7%", grm: "11.8×", ppu: "$365k", ppsf: "$330", active: "44", cuts: "14%", avgCut: "-9.6%", stale: "16%" },
        { county: "San Mateo", cap: "4.5%", grm: "14.8×", ppu: "$449k", ppsf: "$653", active: "20", cuts: "15%", avgCut: "-4.9%", stale: "30%" },
        { county: "Santa Clara", cap: "5.2%", grm: "12.1×", ppu: "$360k", ppsf: "$465", active: "30", cuts: "23%", avgCut: "-4.4%", stale: "33%" },
        { county: "Alameda", cap: "6.2%", grm: "9.9×", ppu: "$250k", ppsf: "$310", active: "75", cuts: "28%", avgCut: "-9.3%", stale: "40%" },
    ],
    "2-4": [
        { county: "San Francisco", cap: "5.2%", grm: "15.8×", ppu: "$608k", ppsf: "$430", active: "18", cuts: "28%", avgCut: "-7.1%", stale: "17%" },
        { county: "San Mateo", cap: "4.8%", grm: "16.8×", ppu: "$562k", ppsf: "$552", active: "4", cuts: "25%", avgCut: "-9.0%", stale: "0%" },
        { county: "Santa Clara", cap: "4.4%", grm: "15.3×", ppu: "$470k", ppsf: "$515", active: "19", cuts: "21%", avgCut: "-7.6%", stale: "16%" },
        { county: "Alameda", cap: "6.1%", grm: "11.0×", ppu: "$299k", ppsf: "$425", active: "17", cuts: "41%", avgCut: "-8.4%", stale: "41%" },
    ],
};

export type CapPeriod = "ttm" | "q3" | "ask";

export const CAP_COMPARE: Record<CapPeriod, readonly { name: string; val: number | null }[]> = {
    ttm: [
        { name: "Alameda", val: 6.77 },
        { name: "Santa Clara", val: 5.09 },
        { name: "San Francisco", val: 4.99 },
        { name: "San Mateo", val: 4.65 },
    ],
    q3: [
        { name: "Alameda", val: 7.31 },
        { name: "Santa Clara", val: 5.09 },
        { name: "San Francisco", val: 4.84 },
        { name: "San Mateo", val: 4.27 },
    ],
    ask: [
        { name: "Alameda", val: 6.17 },
        { name: "San Francisco", val: 5.7 },
        { name: "Santa Clara", val: 5.21 },
        { name: "San Mateo", val: 4.51 },
    ],
};

export const LOAN_TERMS: Record<AssetTier, { note: string; rows: readonly { term: string; rate: string; dscr: string; ltv: string }[] }> = {
    "5-50": {
        note: "Agency loans require a 1.25× DSCR, which caps actual LTV at 50%–62% outside Alameda. Bridge rates exclude rate-cap costs.",
        rows: [
            { term: "2-Year Bridge (IO)", rate: "6.75%–8.90%", dscr: "1.00×–1.10×", ltv: "70%–75%" },
            { term: "5-Year Fixed", rate: "6.05%–6.80%", dscr: "1.25× min", ltv: "75% max" },
            { term: "7-Year Fixed", rate: "6.10%–6.75%", dscr: "1.25× min", ltv: "80% max" },
            { term: "10-Year Fixed", rate: "6.01%–6.61%", dscr: "1.25× min", ltv: "80% max" },
        ],
    },
    "2-4": {
        note: "Conventional 2–4 unit investment loans cap at 75% LTV (25% down). A 30-year DSCR fixed loan prices near 7.12% at 70% LTV.",
        rows: [
            { term: "2-Year Rehab (IO)", rate: "8.50%–10.50%", dscr: "0.75×–1.00×", ltv: "75%–80%" },
            { term: "5-Year DSCR ARM", rate: "6.75%–7.35%", dscr: "1.00×–1.15×", ltv: "75%–80%" },
            { term: "7-Year DSCR ARM", rate: "6.85%–7.45%", dscr: "1.00×–1.20×", ltv: "75%–80%" },
            { term: "10-Year / 30-Yr Fix", rate: "7.10%–7.50%", dscr: "1.00×–1.20×", ltv: "75% max" },
        ],
    },
};

export const SALES_TAKEAWAYS = [
    {
        lead: "Alameda sellers ask too much.",
        body: "Sellers ask a 6.2% cap rate while Q3 deals closed at 7.3%. As a result, 40% of active listings have sat for six months or more.",
    },
    {
        lead: "SF 5–50 unit buildings still move.",
        body: "San Francisco posted the fewest price cuts (14%) and the highest volume over the past year: 269 single-building sales, plus a 48-building portfolio trade on November 2.",
    },
    {
        lead: "Judge 2–4 units by price per unit, not cap rate.",
        body: "Owner-occupants push SF and Peninsula prices to $660k–$740k per unit. Compare buildings by price per unit or gross rent multiplier (15×–17× GRM).",
    },
] as const;

export const ECONOMY_SIGNALS = [
    {
        county: "San Francisco",
        metric1: "9.7M sq ft",
        label1: "AI office space (+37% YTD)",
        metric2: "+1.2% YoY",
        label2: "Net jobs (SF–SM metro)",
        metric3: "3.7%",
        label3: "Unemployment (Oct ’26)",
        summary: "AI wealth lifts luxury rents, while everyday renters balk near $4,200.",
        detail: "AI firms now lease 13.6% of San Francisco’s occupied office space. Anthropic’s $81.3B IPO minted new local wealth, and OpenAI and Anthropic backed a $240M fund to restart stalled housing projects. SF–San Mateo payrolls added 13,200 net jobs over the past year, yet non-AI renters push back once 1-bedroom rents top $4,200.",
    },
    {
        county: "San Mateo",
        metric1: "1.8M sq ft",
        label1: "Q3 office leasing (7-yr high)",
        metric2: "+1.2% YoY",
        label2: "Net jobs (SF–SM metro)",
        metric3: "3.6%",
        label3: "Unemployment (Oct ’26)",
        summary: "AI leasing spills down Highway 101, and lower rents pull commuters onto Caltrain.",
        detail: "San Mateo County posted a seven-year high in Q3 office leasing (1.8M sq ft) and holds the Bay Area’s lowest unemployment rate. AI and robotics firms—including Replit (147K sq ft in Foster City), Skydio, and Sunday AI—signed more than 1.1M sq ft alongside Hadrian’s 1M sq ft South San Francisco campus. With 1-bedrooms ~$1,300/month cheaper than San Francisco (and 2-bedrooms ~$2,000 cheaper) along electric Caltrain, local supply fell 28% and quality-adjusted rents rose ~14%–15% YTD.",
    },
    {
        county: "Santa Clara",
        metric1: "690K sq ft",
        label1: "Nvidia HQ expansion",
        metric2: "+2.1% YoY",
        label2: "Net jobs (+25K, San Jose MSA)",
        metric3: "3.9%",
        label3: "Unemployment (Oct ’26)",
        summary: "AI hardware hiring lifts 2-bedrooms, while legacy tech cuts cool 1-bedrooms.",
        detail: "Santa Clara led the Bay Area in net hiring over the past year, adding 25,100 jobs across the San Jose metro in healthcare, hardware manufacturing, and professional services. In November, the city approved Nvidia’s 693,000 sq ft headquarters expansion, helping lift 2-bedroom rents 4.5% in a single month in Palo Alto and Santa Clara. Legacy tech layoffs still cooled 1-bedroom rents in Sunnyvale.",
    },
    {
        county: "Alameda",
        metric1: "8.3%",
        label1: "Warehouse vacancy",
        metric2: "+0.5% YoY",
        label2: "Net jobs (East Bay metro)",
        metric3: "4.3%",
        label3: "Unemployment (Oct ’26)",
        summary: "Local job growth lags, but SF’s rent gap keeps East Bay apartments full.",
        detail: "East Bay payrolls grew 0.5% over the past year (+5,700 jobs across Alameda and Contra Costa) as government and healthcare gains offset manufacturing and construction cuts. Warehouse rents fell 3.6%. Even so, a 1-bedroom in Alameda County costs ~$2,000/month less than in San Francisco, keeping Oakland and Berkeley apartments near BART full.",
    },
] as const;

export type PolicyPoint = {
    label: string;
    text: string;
};

export type PolicyItem = {
    name: string;
    status: string;
    tone: "error" | "warning" | "success" | "accent";
    summary: string;
    detail?: string;
    points?: readonly PolicyPoint[];
};

export const BALLOT_ITEMS: readonly PolicyItem[] = [
    {
        name: "Berkeley Measure W",
        status: "Starts Jan 1, 2027",
        tone: "accent",
        summary: "Higher city transfer taxes hit $1.9M+ sales across the full price.",
        detail: "Berkeley made its higher real estate transfer tax permanent and added two brackets: 3.0% at $1.9M and 3.5% at $3.0M (up from 2.5% above $1.6M). Because the higher rate applies to the entire price, crossing $1.9M adds ~$9,500 in tax and crossing $3.0M adds ~$15,000. Buyers and sellers usually split the tax 50/50, and it affects more than 80% of Berkeley multifamily listings.",
    },
    {
        name: "Berkeley Measure X",
        status: "Starts Jan 1, 2027",
        tone: "accent",
        summary: "Annual catch-up rent hikes cap at 10%, and 5+ unit buildings can unionize.",
        detail: "Landlords can no longer stack unused annual increases to raise a rent-controlled unit more than 10% in 12 months; unused hikes stay banked for later years. Measure X also lowers the threshold for official tenant unions in self-managed buildings from 10 units to 5, locks in rent control for current tenants, and moves the Rent Board fee deadline from July 1 to September 30.",
    },
    {
        name: "Oakland Measure FF",
        status: "Starts Jan 1, 2027",
        tone: "accent",
        summary: "Lenders now owe city transfer tax on 5+ unit foreclosures.",
        detail: "Oakland ended its transfer-tax exemption for banks taking back 5+ unit buildings through foreclosure or deed-in-lieu. The city now taxes fair market value—at up to 2.5% above $5M—rather than the loan balance, raising workout costs. Exemptions remain for 1–4 unit homes bought by individuals or family trusts, community banks under $10B in assets, and qualifying affordable-housing conversions.",
    },
    {
        name: "San Francisco Proposition J",
        status: "Starts Mar 1, 2027",
        tone: "accent",
        summary: "Foreclosures on 5+ unit buildings face 2.25%–5.50% transfer taxes with no grace period.",
        detail: "Like Oakland’s Measure FF, Prop J ends San Francisco’s transfer-tax exemption when lenders take back 5+ unit or commercial buildings through foreclosure or deed-in-lieu. The city taxes fair market value at standard tiered rates, with no grandfathering for foreclosures already underway on March 1 (1–4 unit homes stay exempt). Voters also rejected Prop I (51.7% No), which would have locked in the 5.5%–6.0% tax on $10M+ sales.",
    },
    {
        name: "Redwood City Measure E",
        status: "Defeated · 53.7% No",
        tone: "accent",
        summary: "Voters rejected local rent control, keeping Redwood City under California’s state cap.",
        detail: "Certified December 3 (53.7% No). Measure E would have capped rent hikes on pre-1995 apartments at 60% of inflation (5% max), extended eviction limits to single-family homes and ADUs, and required four months’ rent or $12,000+ in relocation pay. Instead, the Peninsula stays under AB 1482, which allows increases up to 8.8% in San Mateo County through July 2027.",
    },
    {
        name: "2027 California Landlord Laws",
        status: "Jan 1 & Apr 1, 2027",
        tone: "accent",
        summary: "New state rules cover eviction service, edited listing photos, pet policies, and disaster caps.",
        points: [
            {
                label: "Eviction service (Jan 1 · AB 747 / AB 2042):",
                text: "Process servers must attempt in-person delivery three times on different days and times—with timestamped GPS photos—before posting court papers, using a new six-language summons.",
            },
            {
                label: "AI and edited photos (Jan 1 · AB 2025):",
                text: "Ads with AI-generated or digitally altered photos (such as virtual staging) must disclose the edits and show or link to the original image. Basic lighting and cropping are exempt.",
            },
            {
                label: "Written pet policies (Apr 1 · SB 1296):",
                text: "Landlords must publish a written pet policy in every ad and include it with every application. No-pet policies remain legal.",
            },
            {
                label: "Disaster caps and balcony fines (Jan 1 & ongoing):",
                text: "SB 1365 extends the 10% emergency price-gouging cap to leases of any length during declared disasters. SB 721 balcony inspection fines remain active.",
            },
        ],
    },
];

export const ZONING_ITEMS: readonly PolicyItem[] = [
    {
        name: "California SB 79",
        status: "Active Jul 1, 2026",
        tone: "accent",
        summary: "State law allows taller apartments near BART and Caltrain despite stricter local zoning.",
        detail: "Within half a mile of major rail stops, SB 79 allows 5+ unit buildings up to 65–75 feet tall (6–7 stories) and 100–120 units per acre without local rezoning. Developers cannot demolish existing rent-controlled buildings to use it.",
    },
    {
        name: "San Mateo Plan 2040",
        status: "Proposed Nov 30",
        tone: "accent",
        summary: "Six new high-density districts along Caltrain and El Camino Real.",
        detail: "The plan updates local zoning to meet San Mateo’s state target of 7,015 new homes by concentrating taller multifamily and mixed-use buildings along transit corridors.",
    },
    {
        name: "Mountain View Upzoning",
        status: "Approved Nov 24",
        tone: "accent",
        summary: "A citywide zoning overhaul adds capacity for 10,000–16,000 homes.",
        detail: "The City Council raised residential density across transit and commercial corridors, expanding long-term redevelopment options for older mid-market sites.",
    },
    {
        name: "San Jose & ADU Play",
        status: "Permanent Dec 2",
        tone: "accent",
        summary: "San Jose locked in construction tax breaks as ADU upside spreads.",
        detail: "San Jose made its multifamily construction tax discounts permanent to keep new projects viable. Across the Bay Area, more than 21% of multifamily listings now pitch backyard accessory dwelling units (ADUs) as value-add upside.",
    },
];

export function monthlyNov2026JsonLd(): Record<string, unknown> {
    const url = canonicalUrl(MONTHLY_NOV_2026_PATH);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Report",
                "@id": `${url}#report`,
                url,
                name: MONTHLY_NOV_2026_TITLE,
                description: MONTHLY_NOV_2026_DESCRIPTION,
                datePublished: "2026-12-11",
                dateModified: "2026-12-12",
                inLanguage: "en-US",
                isPartOf: { "@id": WEBSITE_ID },
                publisher: { "@id": ORGANIZATION_ID, name: ORGANIZATION_NAME },
                about: {
                    "@type": "Place",
                    name: "San Francisco Bay Area, CA",
                },
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${url}#breadcrumb`,
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
                    { "@type": "ListItem", position: 2, name: "Research", item: canonicalUrl(RESEARCH_HUB_PATH) },
                    { "@type": "ListItem", position: 3, name: "Monthly Report — November 2026", item: url },
                ],
            },
        ],
    };
}
