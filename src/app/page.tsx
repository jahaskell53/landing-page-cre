import type { Metadata } from "next";
import { HomepageJsonLd } from "./welcome/homepage-json-ld";
import { LandingHome, getHomepageMetadata } from "./welcome/landing-home";

/**
 * Revalidate hourly so `/` serves from Vercel's edge cache instead of
 * `private, no-store` dynamic SSR. Campaign query tags (`?tag=broker`,
 * `?tag=investor`, `?tag=leads`) are resolved client-side in `HeroVariantProvider`.
 */
export const revalidate = 3600;

export const metadata: Metadata = getHomepageMetadata("control");

export default function HomePage() {
    return (
        <>
            <HomepageJsonLd />
            <LandingHome initialVariant="control" />
        </>
    );
}
