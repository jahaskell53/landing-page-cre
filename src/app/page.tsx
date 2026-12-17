import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { HERO_VARIANT_LEGACY_QUERY, HERO_VARIANT_QUERY, resolveHeroVariantFromParams } from "@/lib/hero-copy";
import { HomepageJsonLd } from "./welcome/homepage-json-ld";
import { LandingHome, getHomepageMetadata } from "./welcome/landing-home";

type HomePageSearchParams = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

function buildRedirectQuery(params: HomePageSearchParams): string {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (key === HERO_VARIANT_QUERY || key === HERO_VARIANT_LEGACY_QUERY || value === undefined) continue;
        if (Array.isArray(value)) {
            for (const item of value) next.append(key, item);
        } else {
            next.set(key, value);
        }
    }
    const qs = next.toString();
    return qs ? `?${qs}` : "";
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<HomePageSearchParams> }): Promise<Metadata> {
    const params = await searchParams;
    const variant = resolveHeroVariantFromParams(firstParam(params[HERO_VARIANT_QUERY]), firstParam(params[HERO_VARIANT_LEGACY_QUERY]));
    return getHomepageMetadata(variant ?? "control");
}

export default async function HomePage({ searchParams }: { searchParams: Promise<HomePageSearchParams> }) {
    const params = await searchParams;
    const variant = resolveHeroVariantFromParams(firstParam(params[HERO_VARIANT_QUERY]), firstParam(params[HERO_VARIANT_LEGACY_QUERY]));

    if (variant === "bov") {
        permanentRedirect(`/brokers${buildRedirectQuery(params)}`);
    }

    return (
        <>
            <HomepageJsonLd />
            <LandingHome initialVariant={variant ?? "control"} hasUrlOverride={variant != null} />
        </>
    );
}
