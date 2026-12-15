/**
 * Verified November 2026 dataset and SEO metadata for the OpenMidmarket Monthly
 * Bay Area Mid-Market Multifamily Intelligence report (`/research/monthly-november-2026`).
 *
 * Rental figures come from OpenMidmarket's weekly Zillow apartment index
 * (REIT & non-REIT combined, Mar 10 – Nov 30, 2026), cross-checked against
 * Crexi 2–4u, 5–50u, and 50+ REIT unit-rent history for Nov '25–Nov '26 YoY shifts.
 * Employment and unemployment data come from CA EDD / BLS.
 */
import { ORGANIZATION_ID, SITE_ORIGIN, WEBSITE_ID } from "@/lib/organization";
import { RESEARCH_HUB_PATH } from "@/lib/research/bay-area-report";
import { canonicalUrl, ORGANIZATION_NAME } from "@/lib/seo";

export const MONTHLY_NOV_2026_PATH = "/research/monthly-november-2026";
export const MONTHLY_NOV_2026_TITLE =
  "OpenMidmarket Monthly: Bay Area Mid-Market Multifamily Intelligence — November 2026";
export const MONTHLY_NOV_2026_SHORT_TITLE =
  "Bay Area Mid-Market Multifamily Intelligence — November 2026";
export const MONTHLY_NOV_2026_DESCRIPTION =
  "November 2026 Bay Area multifamily report covering rents, supply, active price cuts, job growth, and 2027 ballot/zoning deadlines across San Francisco, San Mateo, Santa Clara, and Alameda counties.";

export type CountyKey = "sf" | "sm" | "sc" | "al";

export type CountyMeta = {
  key: CountyKey;
  name: string;
  lightColor: string;
  darkColor: string;
};

export const MONTHS = [
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
] as const;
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

export const CREXI_MONTHS = [
  "Nov ’25",
  "Dec",
  "Jan ’26",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
] as const;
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
  {
    key: "sf",
    name: "San Francisco",
    lightColor: "#0f1f4b",
    darkColor: "#60a5fa",
  },
  { key: "sm", name: "San Mateo", lightColor: "#0284c7", darkColor: "#38bdf8" },
  {
    key: "sc",
    name: "Santa Clara",
    lightColor: "#0d9488",
    darkColor: "#2dd4bf",
  },
  { key: "al", name: "Alameda", lightColor: "#d97706", darkColor: "#fbbf24" },
];

export const HERO_KPIS = [
  { label: "1BR Asking Rent", value: "$2,600", accent: false },
  { label: "2BR Asking Rent", value: "$3,200", accent: false },
  { label: "Cap Rate", value: "5.5%", accent: true },
  { label: "Net Jobs Added", value: "+44,000", accent: false },
] as const;

export const CREXI_RENT_YOY: Record<1 | 2, string> = {
  1: "Crexi 2–50u YoY (Nov ’25–Nov ’26): SF +26.9% · San Mateo +8.1% · Santa Clara +7.0% · Alameda +5.3%",
  2: "Crexi 2–50u YoY (Nov ’25–Nov ’26): SF +29.4% · San Mateo +14.6% · Santa Clara +1.6% · Alameda +4.3%",
};

export const BRIEF_SHIFTS = [
  {
    title: "SF rents hit a wall",
    body: "San Francisco 1-bedroom asking rents cooled from $4,700 to $4,550 across all apartments (and stalled near $4,200 for non-REIT buildings), while 45% of listings active over a week cut rent by 2% or more. After a big jump this year, renters are pushing back—asking too much now just leaves apartments sitting empty longer.",
    href: "#rents",
    linkLabel: "See rent trends →",
  },
  {
    title: "Fewer rentals on the market outside SF",
    body: "Weekly 1-bedroom apartment listings fell 13%–24% since March across San Mateo, Santa Clara, and Alameda as renters priced out of SF moved there and local hiring stayed steady. With fewer open units to choose from, landlords outside SF can hold their ground on renewal rents.",
    href: "#supply",
    linkLabel: "See available units →",
  },
  {
    title: "East Bay transfer taxes rise January 1",
    body: "Berkeley Measures W and X and Oakland Measure FF take effect January 1, raising transfer taxes and tightening rent rules. Higher selling costs and stricter rent limits mean East Bay sellers have a reason to close before year-end, and buyers will likely offer less in 2027.",
    href: "#policy",
    linkLabel: "See East Bay rules →",
  },
  {
    title: "Peninsula rent control failed",
    body: "Redwood City voters rejected Measure E with 53.7% voting No, keeping the Peninsula under California’s statewide rent cap. That avoids strict local rent limits and big tenant buyout rules, making the Peninsula more predictable for owners than the East Bay.",
    href: "#redwood-city-measure-e",
    linkLabel: "See Measure E →",
  },
] as const;

/** All Zillow apartments (REIT & non-REIT), Mar–Nov 2026 (Feb = null since REIT tracking starts Mar '26; Sep = null gap). */
export const RENT_SERIES: Record<
  1 | 2,
  Record<CountyKey, readonly (number | null)[]>
> = {
  1: {
    sf: [null, 3815, 4056, 4158, 4366, 4533, 4692, null, 4694, 4550],
    sm: [null, 3303, 3375, 3407, 3477, 3533, 3660, null, 3616, 3749],
    sc: [null, 3160, 3214, 3242, 3379, 3454, 3475, null, 3390, 3376],
    al: [null, 2375, 2363, 2386, 2399, 2420, 2493, null, 2562, 2650],
  },
  2: {
    sf: [null, 5172, 5448, 5700, 5831, 6332, 6720, null, 6420, 6066],
    sm: [null, 3967, 3974, 4072, 4166, 4398, 4687, null, 4618, 4695],
    sc: [null, 3695, 3851, 3876, 4025, 4163, 4239, null, 4075, 3980],
    al: [null, 2865, 2858, 2865, 2886, 2922, 2995, null, 3095, 3150],
  },
};

export type RentUnitTier = "2_4" | "5_50" | "50_plus";

export const CREXI_RENT_SERIES: Record<
  RentUnitTier,
  Record<1 | 2, Record<CountyKey, readonly (number | null)[]>>
> = {
  "2_4": {
    1: {
      sf: [
        2995, 3495, 3595, 3195, 3100, 3498, 4050, 3280, 3598, 4150, 4072, 3575,
        4150,
      ],
      sm: [
        2990, 2395, 2250, 2675, 3180, 2195, 2700, 2495, 2700, 2950, 3475, 2950,
        3100,
      ],
      sc: [
        2400, 2298, 2435, 2350, 2595, 2598, 2350, 2345, 2498, 2572, 2098, 2390,
        2260,
      ],
      al: [
        1946, 1895, 2030, 2250, 1900, 2000, 2025, 2295, 2150, 1950, 2000, 1875,
        2349,
      ],
    },
    2: {
      sf: [
        3712, 4150, 4150, 4500, 4000, 4295, 4545, 4075, 5345, 5750, 4472, 5495,
        5500,
      ],
      sm: [
        3150, 3522, 3200, 3599, 3595, 3175, 3100, 3800, 3572, 3595, 3475, 3674,
        3200,
      ],
      sc: [
        2810, 2550, 2695, 2750, 2872, 2650, 2695, 2690, 2780, 2895, 2850, 2695,
        2698,
      ],
      al: [
        2288, 2495, 2300, 2450, 2475, 2450, 2700, 2600, 2495, 2398, 2495, 2395,
        2495,
      ],
    },
  },
  "5_50": {
    1: {
      sf: [
        3192, 3095, 3248, 3095, 3495, 3625, 3595, 3595, 3995, 4100, 4172, 4095,
        4000,
      ],
      sm: [
        2495, 2450, 2395, 2422, 2498, 2525, 2495, 2625, 2695, 2750, 2665, 2700,
        2695,
      ],
      sc: [
        2150, 2250, 2172, 2192, 2200, 2275, 2185, 2295, 2300, 2350, 2300, 2295,
        2335,
      ],
      al: [
        1895, 1895, 1995, 1925, 1950, 1900, 1995, 1995, 1995, 1995, 1950, 1999,
        1995,
      ],
    },
    2: {
      sf: [
        4250, 4200, 4222, 4295, 4298, 4597, 4600, 4695, 5272, 5395, 5822, 5695,
        5498,
      ],
      sm: [
        3025, 3200, 3198, 3225, 3250, 3072, 3372, 3395, 3400, 3448, 3872, 3298,
        3468,
      ],
      sc: [
        2712, 2795, 2850, 2750, 2889, 2872, 2895, 2795, 2872, 2995, 3075, 2995,
        3250,
      ],
      al: [
        2450, 2475, 2400, 2495, 2650, 2498, 2495, 2750, 2595, 2600, 2595, 2600,
        2500,
      ],
    },
  },
  "50_plus": {
    1: {
      sf: [
        4481, 4396, 4558, 4383, 4615, 4730, 4541, 4597, 5055, 5230, 4997, 4978,
        5006,
      ],
      sm: [
        2990, 3119, 3220, 3270, 3337, 3339, 3384, 3433, 3452, 3474, 3499, 3504,
        3446,
      ],
      sc: [
        2850, 2830, 3199, 3596, 3065, 3102, 3136, 3330, 3425, 3299, 3268, 3236,
        3288,
      ],
      al: [
        2342, 2254, 2274, 2289, 2290, 2404, 2414, 2562, 2550, 2457, 2589, 2534,
        2574,
      ],
    },
    2: {
      sf: [
        4564, 5610, 5804, 6032, 6598, 5900, 6495, 6588, 7205, 7256, 7117, 6591,
        6831,
      ],
      sm: [
        3698, 3885, 4254, 3994, 4060, 3850, 4224, 4114, 4500, 4500, 5105, 4320,
        4584,
      ],
      sc: [
        3362, 3394, 3706, 3858, 3674, 3736, 3800, 4093, 3934, 3906, 3929, 3826,
        3879,
      ],
      al: [
        2923, 2977, 2766, 2822, 3033, 2970, 3199, 3090, 3183, 3082, 3200, 3251,
        3136,
      ],
    },
  },
};

export const CREXI_VOLUME_SERIES: Record<
  RentUnitTier,
  Record<1 | 2, Record<CountyKey, readonly number[]>>
> = {
  "2_4": {
    1: {
      sf: [9, 11, 8, 10, 11, 6, 9, 15, 10, 9, 12, 14, 6],
      sm: [1, 3, 3, 2, 1, 3, 5, 3, 4, 3, 2, 3, 4],
      sc: [7, 7, 10, 6, 5, 4, 4, 8, 10, 12, 4, 10, 6],
      al: [22, 11, 18, 10, 17, 11, 12, 22, 16, 13, 17, 11, 9],
    },
    2: {
      sf: [12, 6, 5, 7, 11, 7, 14, 4, 8, 9, 8, 13, 3],
      sm: [8, 6, 9, 5, 3, 2, 6, 3, 4, 9, 4, 4, 3],
      sc: [42, 23, 38, 20, 24, 17, 29, 34, 36, 25, 27, 27, 18],
      al: [26, 23, 35, 25, 24, 16, 19, 33, 17, 18, 14, 19, 25],
    },
  },
  "5_50": {
    1: {
      sf: [98, 105, 88, 57, 77, 84, 60, 85, 100, 77, 94, 115, 78],
      sm: [53, 34, 41, 34, 42, 40, 49, 58, 46, 43, 44, 39, 43],
      sc: [81, 49, 68, 44, 54, 57, 52, 91, 68, 79, 67, 74, 46],
      al: [186, 135, 127, 127, 137, 105, 110, 182, 178, 156, 133, 133, 92],
    },
    2: {
      sf: [49, 29, 38, 31, 32, 32, 35, 33, 36, 30, 38, 47, 42],
      sm: [41, 19, 22, 20, 18, 24, 26, 27, 41, 26, 20, 22, 16],
      sc: [52, 27, 49, 37, 39, 32, 43, 65, 66, 51, 38, 39, 28],
      al: [114, 99, 97, 89, 108, 76, 113, 167, 134, 100, 81, 83, 73],
    },
  },
  "50_plus": {
    1: {
      sf: [36, 36, 24, 29, 43, 34, 48, 48, 59, 72, 47, 74, 56],
      sm: [95, 81, 111, 86, 68, 85, 87, 71, 85, 90, 74, 83, 90],
      sc: [176, 148, 259, 226, 191, 170, 172, 195, 220, 173, 194, 216, 228],
      al: [214, 121, 155, 137, 149, 146, 125, 133, 155, 128, 108, 152, 140],
    },
    2: {
      sf: [38, 28, 25, 17, 16, 25, 35, 26, 34, 38, 31, 29, 31],
      sm: [79, 47, 66, 63, 60, 67, 80, 76, 45, 55, 43, 63, 63],
      sc: [152, 105, 204, 167, 108, 147, 134, 185, 151, 139, 140, 191, 189],
      al: [175, 105, 142, 86, 91, 106, 87, 110, 125, 107, 86, 114, 118],
    },
  },
};

export const NON_REIT_INVENTORY_SERIES: Record<
  1 | 2,
  Record<CountyKey, readonly (number | null)[]>
> = {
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

/**
 * Zillow monthly median asking rents segmented by resolved building unit count
 * (public_property_owners -> crexi_api_comps -> zillow_building_units with
 * physical lower-bound guard and >=16 listed units -> 50+ REIT calibration).
 * Index 0 (Feb '26) is null on 50_plus because REIT building tracking starts
 * in Mar '26, matching INVENTORY_SERIES.
 */
export const ZILLOW_RENT_SERIES: Record<
  RentUnitTier,
  Record<1 | 2, Record<CountyKey, readonly (number | null)[]>>
> = {
  "2_4": {
    1: {
      sf: [3350, 3324, 3350, 3475, 3400, 3440, 3996, null, 4256, 4150],
      sm: [2775, 2679, 2936, 2800, 2595, 2595, 3010, null, 2630, 2575],
      sc: [2375, 2238, 2280, 2308, 2375, 2325, 2350, null, 2516, 2350],
      al: [2000, 2100, 2139, 2150, 2100, 2095, 2100, null, 2111, 2100],
    },
    2: {
      sf: [4898, 4111, 3992, 5000, 4550, 4995, 6255, null, 6105, 5300],
      sm: [3545, 3450, 3450, 3450, 3525, 3725, 3740, null, 3750, 3675],
      sc: [2800, 2800, 2838, 2850, 2825, 2890, 2924, null, 2944, 2850],
      al: [2495, 2499, 2500, 2500, 2500, 2500, 2600, null, 2554, 2567],
    },
  },
  "5_50": {
    1: {
      sf: [3370, 3298, 3470, 3650, 3850, 4075, 4184, null, 4301, 4150],
      sm: [2512, 2572, 2630, 2605, 2695, 2795, 2695, null, 2849, 2800],
      sc: [2295, 2395, 2400, 2395, 2400, 2465, 2498, null, 2648, 2498],
      al: [1950, 2098, 2150, 2099, 2095, 2095, 2098, null, 2175, 2100],
    },
    2: {
      sf: [4495, 4811, 4885, 4938, 5295, 5800, 5875, null, 6336, 6270],
      sm: [3324, 3256, 3300, 3395, 3526, 3711, 3650, null, 3836, 3700],
      sc: [2895, 3000, 3095, 3005, 3095, 3195, 3152, null, 3404, 3300],
      al: [2500, 2731, 2700, 2695, 2664, 2695, 2645, null, 2700, 2600],
    },
  },
  "50_plus": {
    1: {
      sf: [null, 4087, 4312, 4400, 4760, 4893, 4799, null, 4862, 4483],
      sm: [null, 3611, 3691, 3709, 3767, 3827, 3427, null, 3636, 3174],
      sc: [null, 3266, 3327, 3368, 3510, 3544, 3202, null, 3095, 2895],
      al: [null, 2556, 2566, 2640, 2700, 2709, 2530, null, 2587, 2325],
    },
    2: {
      sf: [null, 5383, 5682, 6002, 6169, 6579, 6897, null, 6369, 6300],
      sm: [null, 4382, 4270, 4468, 4517, 4825, 4350, null, 4688, 4200],
      sc: [null, 3934, 4066, 4196, 4353, 4390, 3972, null, 3956, 4090],
      al: [null, 3091, 3084, 3175, 3321, 3314, 3110, null, 3275, 2875],
    },
  },
};

export const ZILLOW_VOLUME_SERIES: Record<
  RentUnitTier,
  Record<1 | 2, Record<CountyKey, readonly (number | null)[]>>
> = {
  "2_4": {
    1: {
      sf: [27, 25, 22, 31, 28, 29, 28, null, 45, 37],
      sm: [10, 14, 9, 10, 10, 8, 8, null, 12, 7],
      sc: [23, 28, 27, 34, 29, 22, 21, null, 23, 22],
      al: [82, 84, 71, 84, 91, 112, 79, null, 66, 56],
    },
    2: {
      sf: [26, 23, 26, 33, 26, 22, 31, null, 32, 35],
      sm: [24, 22, 16, 14, 15, 14, 19, null, 35, 30],
      sc: [91, 76, 72, 92, 90, 97, 65, null, 70, 56],
      al: [162, 142, 148, 191, 181, 175, 136, null, 132, 119],
    },
  },
  "5_50": {
    1: {
      sf: [92, 95, 87, 84, 108, 128, 116, null, 171, 162],
      sm: [88, 90, 81, 98, 89, 77, 67, null, 97, 88],
      sc: [149, 239, 260, 265, 205, 172, 136, null, 199, 158],
      al: [223, 470, 500, 503, 461, 439, 312, null, 365, 263],
    },
    2: {
      sf: [59, 56, 45, 63, 60, 59, 54, null, 108, 100],
      sm: [56, 63, 57, 72, 70, 72, 46, null, 101, 76],
      sc: [106, 202, 198, 199, 180, 175, 140, null, 203, 139],
      al: [237, 469, 455, 513, 500, 473, 319, null, 388, 270],
    },
  },
  "50_plus": {
    1: {
      sf: [null, 399, 400, 393, 374, 403, 227, null, 259, 123],
      sm: [null, 532, 497, 513, 443, 380, 220, null, 245, 105],
      sc: [null, 2019, 1922, 1791, 1385, 1389, 787, null, 815, 355],
      al: [null, 1364, 1233, 1155, 1053, 1061, 536, null, 497, 225],
    },
    2: {
      sf: [null, 241, 237, 222, 231, 265, 191, null, 217, 100],
      sm: [null, 338, 303, 311, 288, 281, 172, null, 199, 83],
      sc: [null, 1680, 1585, 1455, 1224, 1367, 802, null, 841, 356],
      al: [null, 1171, 1125, 1135, 1055, 1029, 531, null, 472, 220],
    },
  },
};

/**
 * Unified Crexi + Zillow deduplicated monthly median asking rents (Nov '25 - Nov '26).
 * Pooled months: Feb-Aug & Oct-Nov '26 for 2_4/5_50; Mar-Aug & Oct-Nov '26 for 50_plus.
 * Pre-Zillow months and Sep '26 (Zillow collection gap) are Crexi-chained using
 * building-level medians (1 vote per building so no single tower hijacks low-n months)
 * scaled by each county/bed/tier's median overlap ratio across all pooled months.
 */
export const MERGED_RENT_SERIES: Record<
  RentUnitTier,
  Record<1 | 2, Record<CountyKey, readonly number[]>>
> = {
  "2_4": {
    1: {
      sf: [
        3063, 3574, 3676, 3395, 3170, 3548, 4025, 3875, 3922, 4172, 4136, 4000,
        4000,
      ],
      sm: [
        2945, 2318, 2216, 2635, 2595, 2650, 2750, 2695, 2695, 2775, 3423, 2750,
        2800,
      ],
      sc: [
        2355, 2255, 2330, 2395, 2395, 2472, 2495, 2350, 2424, 2495, 2059, 2449,
        2350,
      ],
      al: [
        1885, 1895, 2048, 1945, 1938, 2000, 2098, 2000, 2095, 2097, 2000, 1998,
        2100,
      ],
    },
    2: {
      sf: [
        3923, 4385, 4385, 4425, 4698, 4795, 4548, 4995, 5495, 5750, 4726, 6245,
        5500,
      ],
      sm: [
        3510, 3691, 3353, 3599, 3722, 3660, 3238, 3800, 3795, 3875, 3641, 3850,
        3495,
      ],
      sc: [
        3002, 2737, 2895, 2848, 2898, 3000, 3000, 2900, 2895, 3000, 3061, 2938,
        2900,
      ],
      al: [
        2375, 2296, 2505, 2625, 2600, 2500, 2598, 2695, 2700, 2650, 2604, 2500,
        2600,
      ],
    },
  },
  "5_50": {
    1: {
      sf: [
        3274, 3251, 3379, 3295, 3495, 3595, 3598, 3795, 3995, 4350, 4303, 4200,
        4295,
      ],
      sm: [
        2545, 2545, 2491, 2500, 2718, 2700, 2695, 2850, 2800, 2798, 2800, 2750,
        2800,
      ],
      sc: [
        2320, 2398, 2266, 2250, 2400, 2425, 2402, 2428, 2442, 2532, 2480, 2500,
        2595,
      ],
      al: [
        1990, 1990, 2095, 1950, 2100, 2150, 2125, 2100, 2095, 2095, 2095, 2095,
        2050,
      ],
    },
    2: {
      sf: [
        4433, 4652, 4682, 4695, 5100, 4795, 4995, 5295, 5995, 6295, 6565, 6070,
        6200,
      ],
      sm: [
        3266, 3401, 3455, 3348, 3395, 3395, 3395, 3545, 3698, 3795, 4157, 4025,
        3995,
      ],
      sc: [
        2905, 3008, 3013, 2900, 2998, 3095, 3095, 3100, 3181, 3205, 3228, 3295,
        3250,
      ],
      al: [
        2641, 2641, 2668, 2565, 2797, 2795, 2695, 2750, 2707, 2695, 2797, 2749,
        2750,
      ],
    },
  },
  "50_plus": {
    1: {
      sf: [
        4068, 3979, 4544, 3944, 4097, 4332, 4346, 4569, 4832, 4868, 4873, 4915,
        4681,
      ],
      sm: [
        3334, 3274, 3379, 3393, 3540, 3579, 3566, 3694, 3762, 3777, 3860, 3750,
        3939,
      ],
      sc: [
        3169, 3182, 3143, 3179, 3238, 3295, 3347, 3472, 3529, 3523, 3317, 3425,
        3415,
      ],
      al: [
        2427, 2451, 2397, 2467, 2518, 2557, 2581, 2686, 2690, 2703, 2663, 2717,
        2790,
      ],
    },
    2: {
      sf: [
        4626, 4376, 5230, 5497, 5469, 5701, 5918, 6066, 6590, 6870, 6292, 6415,
        6080,
      ],
      sm: [
        3972, 4304, 4198, 4153, 4313, 4228, 4375, 4539, 4767, 4802, 4451, 4896,
        4992,
      ],
      sc: [
        3760, 3770, 3886, 3851, 3929, 4039, 4182, 4300, 4334, 4343, 4321, 4160,
        4069,
      ],
      al: [
        2833, 3010, 2818, 2946, 3040, 3081, 3178, 3242, 3257, 3299, 3342, 3385,
        3318,
      ],
    },
  },
};

export const MERGED_VOLUME_SERIES: Record<
  RentUnitTier,
  Record<1 | 2, Record<CountyKey, readonly number[]>>
> = {
  "2_4": {
    1: {
      sf: [9, 11, 8, 19, 30, 40, 28, 44, 32, 26, 12, 36, 39],
      sm: [1, 3, 3, 12, 18, 23, 23, 29, 24, 14, 2, 13, 17],
      sc: [7, 7, 10, 32, 36, 38, 36, 49, 36, 39, 4, 37, 47],
      al: [22, 11, 18, 37, 66, 63, 60, 85, 61, 54, 17, 58, 83],
    },
    2: {
      sf: [12, 6, 5, 18, 26, 20, 30, 28, 20, 25, 8, 27, 22],
      sm: [8, 6, 9, 13, 20, 10, 16, 17, 19, 19, 4, 14, 23],
      sc: [42, 23, 38, 48, 68, 52, 63, 71, 67, 51, 27, 46, 54],
      al: [26, 23, 35, 65, 75, 73, 88, 115, 85, 66, 14, 59, 102],
    },
  },
  "5_50": {
    1: {
      sf: [98, 105, 88, 75, 124, 135, 112, 162, 145, 131, 94, 179, 180],
      sm: [53, 34, 41, 47, 90, 89, 93, 130, 90, 68, 44, 59, 71],
      sc: [81, 49, 68, 69, 251, 247, 228, 290, 204, 196, 67, 173, 151],
      al: [186, 135, 127, 159, 488, 470, 443, 534, 454, 350, 133, 342, 305],
    },
    2: {
      sf: [49, 29, 38, 41, 63, 63, 59, 67, 62, 56, 38, 78, 91],
      sm: [41, 19, 22, 28, 48, 71, 65, 79, 78, 53, 20, 57, 48],
      sc: [52, 27, 49, 55, 214, 204, 197, 240, 210, 161, 38, 137, 142],
      al: [114, 99, 97, 124, 472, 404, 430, 524, 422, 301, 81, 275, 258],
    },
  },
  "50_plus": {
    1: {
      sf: [36, 36, 24, 29, 553, 582, 629, 794, 660, 507, 47, 617, 641],
      sm: [95, 81, 111, 86, 796, 798, 798, 877, 624, 500, 74, 604, 585],
      sc: [
        176, 148, 259, 226, 2909, 2865, 2778, 2909, 2274, 1721, 194, 1973, 2044,
      ],
      al: [
        214, 121, 155, 137, 2004, 1919, 1805, 2132, 1803, 1263, 108, 1358, 1338,
      ],
    },
    2: {
      sf: [38, 28, 25, 17, 342, 361, 394, 528, 417, 408, 31, 467, 496],
      sm: [79, 47, 66, 63, 543, 492, 529, 594, 440, 376, 43, 484, 431],
      sc: [
        152, 105, 204, 167, 2386, 2365, 2294, 2626, 2184, 1742, 140, 2044, 2045,
      ],
      al: [
        175, 105, 142, 86, 1766, 1725, 1665, 2061, 1659, 1249, 86, 1331, 1352,
      ],
    },
  },
};

export const INVENTORY_SERIES: Record<
  1 | 2,
  Record<CountyKey, readonly (number | null)[]>
> = {
  1: {
    sf: [null, 659, 637, 587, 601, 646, 698, null, 858, 899],
    sm: [null, 729, 669, 679, 598, 523, 556, null, 652, 636],
    sc: [null, 2485, 2392, 2224, 1740, 1707, 1851, null, 2054, 2076],
    al: [null, 2256, 2135, 1985, 1814, 1829, 1790, null, 1765, 1708],
  },
  2: {
    sf: [null, 427, 409, 394, 396, 426, 542, null, 692, 724],
    sm: [null, 513, 445, 439, 414, 413, 458, null, 601, 539],
    sc: [null, 2190, 2076, 1937, 1687, 1796, 2000, null, 2220, 2150],
    al: [null, 2144, 2068, 2079, 1988, 1920, 1873, null, 1865, 1852],
  },
};

/** All Zillow apartments (REIT & non-REIT) active 7+ days cutting rent by >=2%, Mar–Nov 2026 (Feb = null). */
export const RENT_CUTS_SERIES: Record<CountyKey, readonly (number | null)[]> = {
  sf: [null, 14.6, 12.3, 11.5, 13.9, 21.0, 7.5, null, 20.4, 45.4],
  sm: [null, 14.9, 13.2, 11.2, 14.7, 16.4, 7.5, null, 8.0, 27.7],
  sc: [null, 18.9, 12.8, 10.2, 14.3, 17.1, 10.3, null, 9.0, 33.7],
  al: [null, 14.1, 13.6, 10.3, 16.0, 13.3, 6.4, null, 5.8, 25.8],
};

export const CONCESSIONS_SERIES: Record<
  1 | 2,
  Record<CountyKey, readonly (number | null)[]>
> = {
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

/**
 * All unfurnished Zillow apartments (REIT & non-REIT), same-building comparisons.
 * - `ytd`: Mar–Nov 2026 same-building median change (>=10 matched buildings, >=50 Nov units).
 * - `mom`: Oct–Nov 2026 same-building mean change (>=12 matched buildings, >=50 Nov units).
 */
export const CITY_MOVERS: Record<
  MoverWindow,
  Record<1 | 2, { rising: readonly CityMover[]; lagging: readonly CityMover[] }>
> = {
  mom: {
    1: {
      rising: [
        {
          city: "Livermore",
          rent: "$2,800",
          change: 2.0,
          secondaryLabel: "Mar–Nov +6%",
          units: 53,
        },
        {
          city: "Hayward",
          rent: "$2,400",
          change: 1.7,
          secondaryLabel: "Mar–Nov +4%",
          units: 94,
        },
        {
          city: "Cupertino",
          rent: "$3,675",
          change: 1.3,
          secondaryLabel: "Mar–Nov +10%",
          units: 55,
        },
      ],
      lagging: [
        {
          city: "Emeryville",
          rent: "$2,825",
          change: -2.9,
          secondaryLabel: "Mar–Nov +17%",
          units: 63,
        },
        {
          city: "Sunnyvale",
          rent: "$3,550",
          change: -2.8,
          secondaryLabel: "Mar–Nov +7%",
          units: 281,
        },
        {
          city: "San Francisco",
          rent: "$4,550",
          change: -2.3,
          secondaryLabel: "Mar–Nov +13%",
          units: 859,
        },
      ],
    },
    2: {
      rising: [
        {
          city: "Livermore",
          rent: "$3,100",
          change: 1.5,
          secondaryLabel: "Mar–Nov +3%",
          units: 51,
        },
        {
          city: "Hayward",
          rent: "$2,750",
          change: 1.0,
          secondaryLabel: "Mar–Nov +4%",
          units: 155,
        },
        {
          city: "San Leandro",
          rent: "$2,550",
          change: 0.7,
          secondaryLabel: "Mar–Nov +3%",
          units: 102,
        },
      ],
      lagging: [
        {
          city: "San Francisco",
          rent: "$6,030",
          change: -4.4,
          secondaryLabel: "Mar–Nov +17%",
          units: 701,
        },
        {
          city: "Berkeley",
          rent: "$3,200",
          change: -3.2,
          secondaryLabel: "Mar–Nov 0%",
          units: 307,
        },
        {
          city: "Redwood City",
          rent: "$5,675",
          change: -2.0,
          secondaryLabel: "Mar–Nov +8%",
          units: 118,
        },
      ],
    },
  },
  ytd: {
    1: {
      rising: [
        {
          city: "Emeryville",
          rent: "$2,825",
          change: 16.6,
          secondaryLabel: "13 buildings",
          units: 63,
        },
        {
          city: "San Francisco",
          rent: "$4,550",
          change: 13.4,
          secondaryLabel: "95 buildings",
          units: 859,
        },
        {
          city: "Mountain View",
          rent: "$4,220",
          change: 11.3,
          secondaryLabel: "29 buildings",
          units: 226,
        },
      ],
      lagging: [
        {
          city: "Berkeley",
          rent: "$2,500",
          change: 0.9,
          secondaryLabel: "57 buildings",
          units: 209,
        },
        {
          city: "Dublin",
          rent: "$2,715",
          change: 1.7,
          secondaryLabel: "16 buildings",
          units: 126,
        },
        {
          city: "Pleasanton",
          rent: "$2,700",
          change: 2.0,
          secondaryLabel: "11 buildings",
          units: 59,
        },
      ],
    },
    2: {
      rising: [
        {
          city: "San Francisco",
          rent: "$6,030",
          change: 16.8,
          secondaryLabel: "68 buildings",
          units: 701,
        },
        {
          city: "Emeryville",
          rent: "$4,120",
          change: 11.2,
          secondaryLabel: "10 buildings",
          units: 56,
        },
        {
          city: "Oakland",
          rent: "$3,300",
          change: 9.4,
          secondaryLabel: "51 buildings",
          units: 435,
        },
      ],
      lagging: [
        {
          city: "Berkeley",
          rent: "$3,200",
          change: 0.0,
          secondaryLabel: "68 buildings",
          units: 307,
        },
        {
          city: "Dublin",
          rent: "$3,300",
          change: 2.5,
          secondaryLabel: "11 buildings",
          units: 116,
        },
        {
          city: "Pleasanton",
          rent: "$3,275",
          change: 2.7,
          secondaryLabel: "12 buildings",
          units: 90,
        },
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

export const ECONOMY_SIGNALS = [
  {
    county: "SF–San Mateo",
    subtitle: "SF–San Mateo–Redwood City MD",
    metric1: "+1.2% YoY",
    label1: "Net jobs added",
    metric2: "+13,200",
    label2: "Absolute net jobs added",
    metric3: "3.8%",
    label3: "Unemployment (SA)",
    summary:
      "AI office demand lifts SF’s top end and spills south into San Mateo.",
    detail:
      "AI firms lease 13.6% of San Francisco’s occupied offices alongside 1.1M+ sq ft of new Peninsula leases from Replit, Skydio, Sunday AI, and Hadrian. Anthropic’s $81.3B IPO minted new local wealth, and the metro added 13,200 jobs over the past year—yet mid-market renters push back on SF 1BRs above $4,200 and follow lower rents down Caltrain into San Mateo.",
  },
  {
    county: "San Jose–Santa Clara",
    subtitle: "San Jose–Sunnyvale–Santa Clara MSA",
    metric1: "+2.0% YoY",
    label1: "Net jobs added",
    metric2: "+23,700",
    label2: "Absolute net jobs added",
    metric3: "4.0%",
    label3: "Unemployment (SA)",
    summary:
      "Fastest job growth in the Bay Area, concentrated in north county.",
    detail:
      "Healthcare, hardware manufacturing, and professional services added 23,700 jobs—the Bay Area’s fastest pace—alongside Nvidia’s 690K sq ft HQ expansion. Like-for-like rents jumped 9%–11% this year in Mountain View and stayed firm in Palo Alto and Santa Clara, while San Jose grew just 2%–3%.",
  },
  {
    county: "Oakland–East Bay",
    subtitle: "Oakland–Fremont–Berkeley MD",
    metric1: "+0.5% YoY",
    label1: "Net jobs added",
    metric2: "+5,500",
    label2: "Absolute net jobs added",
    metric3: "4.5%",
    label3: "Unemployment (SA)",
    summary:
      "Slow local hiring, offset by renters priced out of San Francisco.",
    detail:
      "East Bay employers added 5,500 jobs over the past year as government and healthcare offset manufacturing and construction cuts, and warehouse rents fell 3.6%. Still, a ~$2,000/month 1-bedroom discount vs. San Francisco keeps Oakland and Berkeley apartments near BART full.",
  },
] as const;

export const EMPLOYMENT_MONTHS = [
  "Jan ’26",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
] as const;

export const EMPLOYMENT_TOOLTIP_MONTHS = [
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
] as const;

export const EMPLOYMENT_VISIBLE_MONTH_INDICES = new Set([0, 2, 4, 6, 8, 9]);

export const UNEMPLOYMENT_MONTHS = [
  "Nov ’24",
  "Dec",
  "Jan ’25",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan ’26",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct ’26",
] as const;

export const UNEMPLOYMENT_TOOLTIP_MONTHS = [
  "Nov 2024",
  "Dec 2024",
  "Jan 2025",
  "Feb 2025",
  "Mar 2025",
  "Apr 2025",
  "May 2025",
  "Jun 2025",
  "Jul 2025",
  "Aug 2025",
  "Sep 2025",
  "Oct 2025 (No BLS/EDD print)",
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
] as const;

export const UNEMPLOYMENT_VISIBLE_MONTH_INDICES = new Set([
  0, 2, 6, 10, 14, 18, 23,
]);
export const UNEMPLOYMENT_GAP_INDEX = 11;

/**
 * LAUS monthly county unemployment rate (%, not seasonally adjusted, Nov 2024–Oct 2026; CA EDD / BLS).
 * Oct 2025 is null (no LAUS release published during the Oct 2025 federal shutdown).
 */
export const UNEMPLOYMENT_SERIES: Record<
  CountyKey,
  readonly (number | null)[]
> = {
  sf: [
    4.1,
    3.8,
    4.2,
    4.1,
    4.0,
    3.8,
    3.8,
    4.2,
    4.4,
    4.5,
    4.3,
    null,
    4.1,
    3.8,
    4.1,
    4.0,
    3.7,
    3.6,
    3.4,
    3.8,
    4.0,
    4.2,
    4.1,
    3.7,
  ],
  sm: [
    3.8,
    3.5,
    3.9,
    3.8,
    3.7,
    3.6,
    3.5,
    4.1,
    4.2,
    4.3,
    4.1,
    null,
    3.9,
    3.6,
    3.8,
    3.7,
    3.5,
    3.4,
    3.2,
    3.7,
    3.8,
    4.0,
    3.9,
    3.6,
  ],
  sc: [
    4.2,
    3.9,
    4.3,
    4.2,
    4.1,
    3.9,
    3.9,
    4.4,
    4.6,
    4.6,
    4.5,
    null,
    4.3,
    3.9,
    4.2,
    4.1,
    3.8,
    3.7,
    3.4,
    4.0,
    4.1,
    4.3,
    4.2,
    3.9,
  ],
  al: [
    4.6,
    4.3,
    4.6,
    4.6,
    4.5,
    4.3,
    4.2,
    4.8,
    5.1,
    5.1,
    4.9,
    null,
    4.7,
    4.4,
    4.6,
    4.5,
    4.3,
    4.1,
    3.9,
    4.4,
    4.7,
    4.9,
    4.7,
    4.3,
  ],
};

/**
 * LAUS monthly metro unemployment rate (%, seasonally adjusted, Nov 2024–Oct 2026; CA EDD / BLS).
 * CA EDD / BLS publish seasonally adjusted LAUS by metro division / MSA:
 * SF & San Mateo share SF–San Mateo–Redwood City MD; Santa Clara tracks San Jose–Sunnyvale–Santa Clara MSA;
 * Alameda tracks Oakland–Fremont–Berkeley MD. Oct 2025 is null (no LAUS release).
 */
export const UNEMPLOYMENT_SA_SERIES: Record<
  CountyKey,
  readonly (number | null)[]
> = {
  sf: [
    4.0,
    3.9,
    3.9,
    3.9,
    3.9,
    3.9,
    3.9,
    4.0,
    4.1,
    4.1,
    4.1,
    null,
    4.1,
    4.1,
    4.0,
    3.9,
    3.8,
    3.8,
    3.7,
    3.6,
    3.6,
    3.7,
    3.8,
    3.8,
  ],
  sm: [
    4.0,
    3.9,
    3.9,
    3.9,
    3.9,
    3.9,
    3.9,
    4.0,
    4.1,
    4.1,
    4.1,
    null,
    4.1,
    4.1,
    4.0,
    3.9,
    3.8,
    3.8,
    3.7,
    3.6,
    3.6,
    3.7,
    3.8,
    3.8,
  ],
  sc: [
    4.3,
    4.3,
    4.2,
    4.2,
    4.2,
    4.3,
    4.3,
    4.4,
    4.4,
    4.4,
    4.5,
    null,
    4.4,
    4.4,
    4.3,
    4.3,
    4.1,
    4.1,
    4.0,
    3.9,
    3.9,
    3.9,
    4.0,
    4.0,
  ],
  al: [
    4.6,
    4.6,
    4.6,
    4.6,
    4.6,
    4.6,
    4.7,
    4.7,
    4.8,
    4.8,
    4.8,
    null,
    4.8,
    4.8,
    4.7,
    4.7,
    4.6,
    4.5,
    4.5,
    4.4,
    4.4,
    4.4,
    4.5,
    4.5,
  ],
};

export type MsaKey = "sf_sm" | "sc" | "al";

export type MsaMeta = {
  key: MsaKey;
  name: string;
  lightColor: string;
  darkColor: string;
};

export const EMPLOYMENT_MSAS: readonly MsaMeta[] = [
  {
    key: "sf_sm",
    name: "SF–San Mateo",
    lightColor: "#0f1f4b",
    darkColor: "#60a5fa",
  },
  {
    key: "sc",
    name: "San Jose–Santa Clara",
    lightColor: "#0d9488",
    darkColor: "#2dd4bf",
  },
  {
    key: "al",
    name: "Oakland–East Bay",
    lightColor: "#d97706",
    darkColor: "#fbbf24",
  },
];

/**
 * CES Total Nonfarm payroll YoY % change by Bay Area metro area (not seasonally adjusted, Jan–Oct 2026; CA EDD / BLS).
 * - sf_sm: SF–San Mateo–Redwood City MD
 * - sc: San Jose–Sunnyvale–Santa Clara MSA
 * - al: Oakland–Fremont–Berkeley MD
 */
export const MSA_JOB_GROWTH_SERIES: Record<MsaKey, readonly number[]> = {
  sf_sm: [0.5, 0.6, 0.6, 0.9, 0.6, 1.1, 1.0, 1.0, 0.7, 1.2],
  sc: [1.6, 1.5, 1.7, 1.3, 1.5, 1.5, 1.4, 1.7, 1.8, 2.0],
  al: [0.3, 0.3, 0.3, 0.0, 0.1, 0.1, -0.3, 0.1, 0.1, 0.5],
};

/**
 * CES Total Nonfarm payroll YoY net jobs added/lost by Bay Area metro area (headcount, Jan–Oct 2026; CA EDD / BLS).
 */
export const MSA_JOB_GROWTH_COUNT_SERIES: Record<MsaKey, readonly number[]> = {
  sf_sm: [5600, 6800, 6600, 9600, 6500, 12400, 11000, 11700, 8200, 13200],
  sc: [18300, 17400, 19100, 15200, 17800, 17300, 16000, 19500, 21200, 23700],
  al: [3600, 4000, 3700, 300, 700, 900, -3100, 800, 700, 5500],
};

/**
 * CES Total Nonfarm payroll YoY % change (not seasonally adjusted, Jan–Oct 2026; CA EDD / BLS Dec 2026 release).
 * SF & San Mateo share SF–San Mateo–Redwood City MD; Santa Clara tracks San Jose–Sunnyvale–Santa Clara MSA;
 * Alameda tracks Oakland–Fremont–Berkeley MD.
 */
export const JOB_GROWTH_SERIES: Record<CountyKey, readonly number[]> = {
  sf: [0.5, 0.6, 0.6, 0.9, 0.6, 1.1, 1.0, 1.0, 0.7, 1.2],
  sm: [0.5, 0.6, 0.6, 0.9, 0.6, 1.1, 1.0, 1.0, 0.7, 1.2],
  sc: [1.6, 1.5, 1.7, 1.3, 1.5, 1.5, 1.4, 1.7, 1.8, 2.0],
  al: [0.3, 0.3, 0.3, 0.0, 0.1, 0.1, -0.3, 0.1, 0.1, 0.5],
};

/**
 * CES Total Nonfarm payroll YoY net jobs added/lost (headcount, not seasonally adjusted, Jan–Oct 2026; CA EDD / BLS).
 */
export const JOB_GROWTH_COUNT_SERIES: Record<CountyKey, readonly number[]> = {
  sf: [5600, 6800, 6600, 9600, 6500, 12400, 11000, 11700, 8200, 13200],
  sm: [5600, 6800, 6600, 9600, 6500, 12400, 11000, 11700, 8200, 13200],
  sc: [18300, 17400, 19100, 15200, 17800, 17300, 16000, 19500, 21200, 23700],
  al: [3600, 4000, 3700, 300, 700, 900, -3100, 800, 700, 5500],
};

export const EMPLOYMENT_TAKEAWAYS = [
  {
    lead: "AI and South Bay hiring carry Bay Area job growth.",
    body: "San Jose–Santa Clara (+23,700, +2.0% YoY) and SF–San Mateo (+13,200, +1.2%) accelerated through October on major AI, hardware, and robotics office expansions.",
  },
  {
    lead: "Narrow hiring drives a split rental market.",
    body: "Growth is concentrated in specialized AI and healthcare roles while legacy firms trim headcount via WARN notices—lifting high-end demand without expanding the renter pool for $4,000+ SF 1BRs.",
  },
  {
    lead: "Oakland–East Bay relies on commuter spillover rather than local hiring.",
    body: "After near-flat summer payrolls, East Bay net job growth remains modest at +0.5% (+5,500), keeping Oakland and Berkeley absorption tied to renters priced out of SF and the Peninsula.",
  },
] as const;

export type EmployerLogoId =
  | "nvidia"
  | "anthropic"
  | "openai"
  | "databricks"
  | "replit"
  | "skydio"
  | "sunday"
  | "kaiser"
  | "aeg"
  | "covenant"
  | "leemah"
  | "wisk"
  | "oracle"
  | "uber"
  | "jabil"
  | "visa";

export type EmployerActivity = {
  logo: EmployerLogoId;
  name: string;
  county: string;
  metric: string;
  detail: string;
};

export const TOP_HIRING_EMPLOYERS: readonly EmployerActivity[] = [
  {
    logo: "nvidia",
    name: "Nvidia",
    county: "Santa Clara",
    metric: "+1,320",
    detail: "HQ expansion (690K sq ft)",
  },
  {
    logo: "openai",
    name: "OpenAI",
    county: "San Francisco",
    metric: "+575",
    detail: "Mission Bay lease (~280K sq ft)",
  },
  {
    logo: "kaiser",
    name: "Kaiser Permanente",
    county: "Alameda / 4 counties",
    metric: "+506",
    detail: "Oakland medical & regional hub",
  },
  {
    logo: "anthropic",
    name: "Anthropic",
    county: "San Francisco",
    metric: "+504",
    detail: "Howard St corridor (~1.0M sq ft)",
  },
  {
    logo: "databricks",
    name: "Databricks",
    county: "San Francisco",
    metric: "+155",
    detail: "SF campus growth ($1B+ plan)",
  },
  {
    logo: "skydio",
    name: "Skydio",
    county: "San Mateo / Alameda",
    metric: "+113",
    detail: "Hayward plant (150K sq ft) + 400K HQ search",
  },
  {
    logo: "sunday",
    name: "Sunday AI",
    county: "San Mateo",
    metric: "+32",
    detail: "Redwood City robotics HQ (52K sq ft)",
  },
  {
    logo: "replit",
    name: "Replit",
    county: "San Mateo",
    metric: "+30",
    detail: "Foster City HQ renewal (200K sq ft)",
  },
];

export const TOP_WARN_LAYOFFS: readonly EmployerActivity[] = [
  {
    logo: "aeg",
    name: "AEG Management Oakland",
    county: "Alameda",
    metric: "-1,605",
    detail: "Oakland Coliseum & Arena operations",
  },
  {
    logo: "covenant",
    name: "Covenant Aviation Security",
    county: "San Francisco",
    metric: "-1,279",
    detail: "SFO airport security contract",
  },
  {
    logo: "leemah",
    name: "LeeMAH Electronics",
    county: "San Mateo",
    metric: "-479",
    detail: "Brisbane plant closure (3 filings)",
  },
  {
    logo: "wisk",
    name: "Wisk Aero",
    county: "Santa Clara",
    metric: "-477",
    detail: "Mountain View electric aviation",
  },
  {
    logo: "oracle",
    name: "Oracle",
    county: "San Mateo / SC / Alameda",
    metric: "-441",
    detail: "Redwood City 279 · Santa Clara 99 · Pleasanton 63",
  },
  {
    logo: "uber",
    name: "Uber Technologies",
    county: "San Francisco / Santa Clara",
    metric: "-430",
    detail: "SF Mission Bay 293 · Sunnyvale 137",
  },
  {
    logo: "jabil",
    name: "Jabil",
    county: "Santa Clara",
    metric: "-382",
    detail: "San Jose electronics manufacturing",
  },
  {
    logo: "visa",
    name: "Visa",
    county: "San Mateo",
    metric: "-320",
    detail: "Foster City corporate headquarters",
  },
];

export type PolicyPoint = {
  label: string;
  date: string;
  text: string;
};

export type PolicyItem = {
  name: string;
  status?: string;
  tone: "error" | "warning" | "success" | "accent";
  summary?: string;
  detail?: string;
  impact?: string;
  points?: readonly PolicyPoint[];
};

export const BALLOT_ITEMS: readonly PolicyItem[] = [
  {
    name: "Berkeley Measure W",
    status: "Jan 1, 2027",
    tone: "accent",
    summary:
      "Higher city transfer taxes hit $1.9M+ sales across the full price.",
    detail:
      "Raises the city transfer tax on the full sale price from 2.5% to 3.0% at $1.9M and 3.5% at $3.0M. Crossing $1.9M adds ~$9,500 in tax, and crossing $3.0M adds ~$15,000—hitting over 80% of Berkeley multifamily listings.",
    impact:
      "Higher closing costs eat straight into seller proceeds and push buyers to lower their offers on almost every multifamily deal in Berkeley. Expect a rush of deals trying to close before January 1, followed by tighter pricing and fewer listings in early 2027.",
  },
  {
    name: "Berkeley Measure X",
    status: "Jan 1, 2027",
    tone: "accent",
    summary:
      "Annual catch-up rent hikes cap at 10%, and 5+ unit buildings can unionize.",
    detail:
      "Stops landlords from stacking unused past rent hikes above 10% in any 12 months. Also lowers the size needed for tenants in self-managed buildings to form a union from 10 units to 5, and moves the Rent Board fee deadline to September 30.",
    impact:
      "Owners who held rents below market for years can no longer catch up quickly, which permanently trims upside on older buildings. Letting 5-unit buildings unionize also brings rent-strike risk and legal headaches down to small mom-and-pop owners for the first time.",
  },
  {
    name: "Oakland Measure FF",
    status: "Jan 1, 2027",
    tone: "accent",
    summary: "Lenders now owe city transfer tax on 5+ unit foreclosures.",
    detail:
      "Ends Oakland’s transfer-tax break when banks take back 5+ unit buildings in foreclosure. The city now taxes full market value—up to 2.5% above $5M—instead of the loan balance. Exempts 1–4 unit homes, community banks under $10B, and affordable-housing conversions.",
    impact:
      "Taking back a distressed Oakland apartment building just got tens of thousands of dollars more expensive for banks. Lenders will likely push harder for loan workouts or short sales instead of foreclosing—and price tighter terms into new Oakland loans.",
  },
  {
    name: "San Francisco Proposition J",
    status: "Mar 1, 2027",
    tone: "accent",
    summary:
      "Foreclosures on 5+ unit buildings face 2.25%–5.50% transfer taxes with no grace period.",
    detail:
      "Ends SF’s foreclosure tax break for 5+ unit and commercial buildings, with no exception for foreclosures already underway on March 1. Homes with 1–4 units stay exempt.",
    impact:
      "With no grace period for foreclosures already underway, lenders facing a 5%+ tax bill will scramble to settle, sell notes at a discount, or close workouts before March 1. Longer term, it adds another cost layer that makes lenders more cautious on larger SF apartment loans.",
  },
  {
    name: "Redwood City Measure E",
    status: "Defeated · 53.7% No",
    tone: "accent",
    summary:
      "Voters rejected local rent control, keeping Redwood City under California’s state cap.",
    detail:
      "Measure E would have capped rent hikes at 60% of inflation—up to 5% max—and required four months’ rent or $12,000+ to displace a tenant. Instead, the Peninsula stays under California’s AB 1482 cap of up to 8.8% through July 2027.",
    impact:
      "A major relief for Peninsula owners—keeping the state rent cap preserves predictable rent growth and avoids costly tenant-buyout rules. Expect buyers priced out of stricter East Bay cities to look even more favorably at San Mateo County.",
  },
  {
    name: "2027 California Landlord Laws",
    tone: "accent",
    points: [
      {
        label: "Eviction notices",
        date: "Jan 1, 2027",
        text: "Process servers must try in-person delivery three times with GPS-timestamped photos before posting papers, using a new six-language form.",
      },
      {
        label: "AI and edited photos",
        date: "Jan 1, 2027",
        text: "Ads using AI or virtual staging must disclose it and link to the original. Basic lighting and cropping are fine.",
      },
      {
        label: "Written pet policies",
        date: "Apr 1, 2027",
        text: "Landlords must post a written pet policy in every ad and hand it out with applications. No-pet rules are still legal.",
      },
      {
        label: "Disaster rent caps & balcony fines",
        date: "Jan 1, 2027",
        text: "The 10% emergency rent-hike cap now covers leases of any length during declared disasters, and SB 721 balcony inspection fines stay active.",
      },
    ],
    impact:
      "Small slip-ups in leasing ads, pet disclosures, or eviction paperwork will now delay turnovers and trigger easy legal challenges. Owners and property managers need to update ad templates, application packets, and process-server checklists before January 1—and keep balcony repairs on schedule to avoid fines.",
  },
];

export const ZONING_ITEMS: readonly PolicyItem[] = [
  {
    name: "California SB 79",
    status: "Active Jul 1, 2026",
    tone: "accent",
    summary:
      "State law allows taller apartments near BART and Caltrain despite stricter local zoning.",
    detail:
      "Lets developers build 5+ unit apartments up to 6–7 stories within half a mile of BART and Caltrain without a local rezoning vote. Existing rent-controlled buildings cannot be torn down to use it.",
    impact:
      "Non-rent-controlled older buildings and underused lots near BART and Caltrain just gained real land value because developers can build taller without fighting a city rezoning vote. Existing rent-controlled apartments stay protected from teardown, keeping older neighborhood supply intact.",
  },
  {
    name: "San Mateo Plan 2040",
    status: "Proposed Nov 30",
    tone: "accent",
    summary:
      "Six new high-density districts along Caltrain and El Camino Real.",
    detail:
      "Rezones six corridors for taller apartments and mixed-use buildings to meet San Mateo’s state target of 7,015 new homes.",
    impact:
      "Owners of older low-rise apartments or retail strips along El Camino Real and Caltrain could see higher land values as redevelopment sites. Over the next several years, more new Class A apartments in these corridors will also add competition for nearby luxury rentals.",
  },
  {
    name: "Mountain View Upzoning",
    status: "Approved Nov 24",
    tone: "accent",
    summary:
      "A citywide zoning overhaul adds capacity for 10,000–16,000 homes.",
    detail:
      "Raises building density along transit and commercial corridors, giving owners of older mid-market buildings more long-term redevelopment upside.",
    impact:
      "Already approved, this raises the ceiling on what can be built on aging corridor properties—giving current owners a stronger future exit to developers. New supply will still take years to deliver, so near-term rents stay driven by North County tech hiring.",
  },
  {
    name: "San Jose & Backyard Units",
    status: "Permanent Dec 2",
    tone: "accent",
    summary:
      "San Jose locked in construction tax breaks as backyard-unit upside spreads.",
    detail:
      "San Jose made construction tax breaks permanent for new apartments. Across the Bay Area, over 21% of listings now pitch adding backyard units to boost income.",
    impact:
      "Permanent tax breaks make new San Jose apartment projects pencil more easily, which should bring steadier new supply there than in neighboring cities. For smaller 2–4 unit owners across the Bay Area, adding a backyard unit is increasingly the clearest way to boost cash flow without buying another building.",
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
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_ORIGIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Research",
            item: canonicalUrl(RESEARCH_HUB_PATH),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "November Report",
            item: url,
          },
        ],
      },
    ],
  };
}
