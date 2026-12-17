"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Building2, DollarSign, FileText, Home, MapPin, Sparkles, TrendingUp, Users, X } from "lucide-react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Property } from "@/components/application/map/property-map";
import { useMapboxStyle } from "@/hooks/use-mapbox-style";
import { APP_ORIGIN } from "@/lib/app-origin";
import { MAPBOX_TOKEN } from "@/lib/mapbox-token";
import { cn } from "@/lib/utils";

mapboxgl.accessToken = MAPBOX_TOKEN;

export interface PreviewUnitMixRow {
    type: string;
    units: number;
    avgRent: string;
    sqft: string;
}

export interface PreviewBroker {
    name: string;
    brokerage: string;
}

export interface PreviewGradeItem {
    label: string;
    code: string;
    score: string;
    rationale: string;
}

export interface PreviewListingDetail extends Property {
    neighborhood: string;
    yearBuilt: number;
    sqft: string;
    pricePerDoor?: string;
    pricePerSqft?: string;
    lotSize?: string;
    zoning?: string;
    propertyType: string;
    listedDate: string;
    // Sales financials & OM stats
    capRateInPlace?: string;
    capRateProForma?: string;
    noi?: string;
    proFormaNoi?: string;
    occupancy?: string;
    cocReturn?: string;
    grm?: string;
    omTitle?: string;
    brokers?: PreviewBroker[];
    // Rent facts & AI assessment
    bedsBaths?: string;
    availableDate?: string;
    laundry?: string;
    parking?: string;
    cooling?: string;
    appliances?: string;
    petPolicy?: string;
    grades?: PreviewGradeItem[];
    // Location scores
    walkScore: number;
    transitScore: number;
    bikeScore: number;
    locationNote: string;
    // Unit mix & description
    unitMixTable: PreviewUnitMixRow[];
    description: string;
}

const DETAIL_SECTION =
    "rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-white/10 dark:bg-gray-800";
const SECTION_TITLE = "flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-gray-50";

function DetailRow({ label, value }: { label: string; value?: string | number | null }) {
    if (value == null || value === "") return null;
    return (
        <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-gray-500 dark:text-gray-300">{label}</dt>
            <dd className="text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">{value}</dd>
        </div>
    );
}

function ModalLocationMiniMap({ coordinates, color }: { coordinates: [number, number]; color: string }) {
    const mapStyle = useMapboxStyle("standard");
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<mapboxgl.Map | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;
        const [lng, lat] = coordinates;

        mapRef.current?.remove();
        mapRef.current = null;

        const m = new mapboxgl.Map({
            container: containerRef.current,
            style: mapStyle,
            center: [lng, lat],
            zoom: 14,
            accessToken: MAPBOX_TOKEN,
            interactive: false,
            attributionControl: false,
        });

        m.on("load", () => {
            m.resize();
            new mapboxgl.Marker({ color }).setLngLat([lng, lat]).addTo(m);
        });

        mapRef.current = m;
        return () => {
            mapRef.current?.remove();
            mapRef.current = null;
        };
    }, [coordinates, color, mapStyle]);

    return <div ref={containerRef} className="h-48 w-full" />;
}

export function ListingDetailPreviewModal({
    listing,
    onClose,
}: {
    listing: PreviewListingDetail | null;
    onClose: () => void;
}) {
    useEffect(() => {
        if (!listing) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [listing, onClose]);

    if (!listing || typeof document === "undefined") return null;

    const isRent = listing.listingSource === "zillow";
    const markerColor = isRent ? "#f97316" : "#0ea5e9";

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={listing.name}
            className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
        >
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-gray-950/45 backdrop-blur-[2px]"
                aria-hidden="true"
                onClick={onClose}
            />

            {/* Modal panel matching app's PropertyDetailModal */}
            <div className="relative z-10 flex h-dvh max-h-dvh w-full max-w-none flex-col overflow-hidden bg-gray-50 shadow-2xl sm:h-[min(90dvh,90vh)] sm:max-h-[min(90dvh,90vh)] sm:max-w-[56rem] sm:rounded-2xl sm:border sm:border-gray-200 dark:bg-gray-900 dark:sm:border-gray-800">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close property details"
                    className="absolute top-3.5 right-4 z-30 flex size-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-600 shadow-xs transition-colors hover:bg-gray-100 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800/90 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                >
                    <X className="size-4" />
                </button>

                <div className="flex h-full min-h-0 flex-1 flex-col overflow-auto">
                    {/* Sticky frosted glass header */}
                    <div className="sticky top-0 z-20 shrink-0 border-b border-gray-200/70 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-gray-900/85">
                        <div className="mx-auto w-full max-w-4xl px-4 py-3.5 pr-14 sm:px-6 sm:py-4 sm:pr-16">
                            <h2 className="text-lg font-semibold tracking-tight text-balance text-gray-900 sm:text-xl dark:text-gray-50">
                                {listing.name}
                            </h2>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-gray-500 dark:text-gray-400">
                                <MapPin className="size-3.5" />
                                {listing.address}
                                <span>· {listing.neighborhood}</span>
                            </p>
                            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                                <span
                                    className={cn(
                                        "rounded-full px-2.5 py-1 text-xs font-medium",
                                        isRent
                                            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300"
                                            : "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
                                    )}
                                >
                                    {isRent ? "For Rent" : "For Sale"}
                                </span>
                                {isRent ? (
                                    <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                                        <span className="text-sm font-bold text-gray-900 tabular-nums dark:text-gray-100">
                                            {listing.price}
                                        </span>
                                        <span className="ml-1 text-xs text-gray-500">Asking Rent</span>
                                    </div>
                                ) : (
                                    listing.capRateInPlace && (
                                        <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                                            <span className="text-sm font-bold text-gray-900 tabular-nums dark:text-gray-100">
                                                {listing.capRateInPlace}
                                            </span>
                                            <span className="ml-1 text-xs text-gray-500">Cap Rate (in-place)</span>
                                        </div>
                                    )
                                )}
                                <a
                                    href={`${APP_ORIGIN}/analytics/rent-comps`}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                                >
                                    <TrendingUp className="size-3.5" />
                                    Check rent upside
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Hero photo card */}
                    <div className="mx-auto w-full max-w-4xl min-w-0 px-4 pt-4 sm:px-6 sm:pt-5">
                        <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-gray-100 shadow-xs dark:border-white/10 dark:bg-gray-800">
                            {listing.thumbnailUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={listing.thumbnailUrl}
                                    alt={listing.name}
                                    className="aspect-[16/9] max-h-[340px] w-full object-cover"
                                />
                            ) : (
                                <div className="flex aspect-[16/9] max-h-[340px] items-center justify-center bg-gray-200 dark:bg-gray-700">
                                    <Building2 className="size-16 text-gray-400 dark:text-gray-300" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* All modal detail tiles (2-column grid matching PropertyDetailLayout) */}
                    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* Tile 1: Overview */}
                            <section className={DETAIL_SECTION}>
                                <h3 className={cn("mb-4", SECTION_TITLE)}>
                                    <Home className="size-4" />
                                    Overview
                                </h3>
                                <dl className="space-y-3 text-sm">
                                    <DetailRow label={isRent ? "Asking Rent" : "Asking Price"} value={listing.price} />
                                    {isRent ? (
                                        <DetailRow label="Layout" value={listing.bedsBaths} />
                                    ) : (
                                        <DetailRow label="Price / Door" value={listing.pricePerDoor} />
                                    )}
                                    <DetailRow label="Units" value={listing.units != null ? `${listing.units} units` : undefined} />
                                    <DetailRow label="Square Footage" value={listing.sqft} />
                                    <DetailRow label="Year Built" value={listing.yearBuilt} />
                                    <DetailRow label="Property Type" value={listing.propertyType} />
                                    <DetailRow label={isRent ? "Available" : "Listed on"} value={isRent ? listing.availableDate : listing.listedDate} />
                                </dl>
                            </section>

                            {/* Tile 2: Financials & Details (Sales) OR Property Facts & Amenities (Rent) */}
                            {isRent ? (
                                <section className={DETAIL_SECTION}>
                                    <h3 className={cn("mb-4", SECTION_TITLE)}>
                                        <Building2 className="size-4" />
                                        Property Facts &amp; Amenities
                                    </h3>
                                    <dl className="space-y-3 text-sm">
                                        <DetailRow label="Laundry" value={listing.laundry} />
                                        <DetailRow label="Parking" value={listing.parking} />
                                        <DetailRow label="Heating & Cooling" value={listing.cooling} />
                                        <DetailRow label="Appliances" value={listing.appliances} />
                                        <DetailRow label="Pet Policy" value={listing.petPolicy} />
                                        <DetailRow label="Listed on" value={listing.listedDate} />
                                    </dl>
                                </section>
                            ) : (
                                <section className={DETAIL_SECTION}>
                                    <h3 className={cn("mb-4", SECTION_TITLE)}>
                                        <DollarSign className="size-4" />
                                        Financials &amp; Details
                                    </h3>
                                    <dl className="space-y-3 text-sm">
                                        <DetailRow label="Cap Rate (in-place)" value={listing.capRateInPlace} />
                                        <DetailRow label="Pro-Forma Cap Rate" value={listing.capRateProForma} />
                                        <DetailRow label="NOI (in-place)" value={listing.noi} />
                                        <DetailRow label="Pro-Forma NOI" value={listing.proFormaNoi} />
                                        <DetailRow label="Occupancy" value={listing.occupancy} />
                                        <DetailRow label="Price / Sq Ft" value={listing.pricePerSqft} />
                                        <DetailRow label="Lot Size" value={listing.lotSize} />
                                        <DetailRow label="Zoning" value={listing.zoning} />
                                    </dl>
                                </section>
                            )}

                            {/* Tile 3: OM Stats (Sales) OR AI Condition & Quality (Rent) */}
                            {isRent && listing.grades && listing.grades.length > 0 ? (
                                <section className={DETAIL_SECTION}>
                                    <h3 className={cn("mb-4", SECTION_TITLE)}>
                                        <Sparkles className="size-4" />
                                        Condition &amp; Quality Assessment
                                    </h3>
                                    <div className="space-y-3.5 text-sm">
                                        {listing.grades.map((g) => (
                                            <div key={g.label} className="space-y-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-medium text-gray-900 dark:text-gray-100">{g.label}</span>
                                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 tabular-nums dark:bg-blue-500/15 dark:text-blue-300">
                                                        {g.code} · {g.score}
                                                    </span>
                                                </div>
                                                <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">{g.rationale}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            ) : !isRent ? (
                                <section className={DETAIL_SECTION}>
                                    <h3 className={cn("mb-4", SECTION_TITLE)}>
                                        <FileText className="size-4" />
                                        OM Stats
                                    </h3>
                                    <dl className="space-y-3 text-sm">
                                        <DetailRow label="Cap Rate (in-place)" value={listing.capRateInPlace} />
                                        <DetailRow label="Cap Rate (pro forma)" value={listing.capRateProForma} />
                                        <DetailRow label="Cost / Door" value={listing.pricePerDoor} />
                                        <DetailRow label="CoC Return" value={listing.cocReturn} />
                                        <DetailRow label="GRM" value={listing.grm} />
                                        {listing.omTitle && (
                                            <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3 dark:border-white/10">
                                                <dt className="text-gray-500 dark:text-gray-300">Offering Memorandum</dt>
                                                <dd className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                    {listing.omTitle}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                </section>
                            ) : null}

                            {/* Tile 4: Location (Mini map + scores) */}
                            <section className={cn(DETAIL_SECTION, "overflow-hidden p-0 sm:p-0")}>
                                <div className="border-b border-gray-100 px-5 py-4 dark:border-white/10">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="size-4 text-gray-500 dark:text-gray-300" />
                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Location</h3>
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{listing.locationNote}</p>
                                </div>
                                <ModalLocationMiniMap coordinates={listing.coordinates} color={markerColor} />
                                <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 px-3 py-3 text-center dark:divide-white/10 dark:border-white/10">
                                    <div>
                                        <div className="text-sm font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                                            {listing.walkScore}
                                        </div>
                                        <div className="text-[11px] text-gray-500 dark:text-gray-400">Walk Score</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                                            {listing.transitScore}
                                        </div>
                                        <div className="text-[11px] text-gray-500 dark:text-gray-400">Transit</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                                            {listing.bikeScore}
                                        </div>
                                        <div className="text-[11px] text-gray-500 dark:text-gray-400">Bike Score</div>
                                    </div>
                                </div>
                            </section>

                            {/* Tile 5: Listing Brokers (Sales only) */}
                            {!isRent && listing.brokers && listing.brokers.length > 0 && (
                                <section className={cn(DETAIL_SECTION, "md:col-span-2")}>
                                    <h3 className={cn("mb-4", SECTION_TITLE)}>
                                        <Users className="size-4" />
                                        Listing Brokers
                                    </h3>
                                    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                        {listing.brokers.map((broker) => (
                                            <div
                                                key={broker.name}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200/70 bg-gray-50/80 px-4 py-3 dark:border-white/5 dark:bg-gray-900/50"
                                            >
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{broker.name}</span>
                                                <span className="text-right text-xs text-gray-500 dark:text-gray-400">{broker.brokerage}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Tile 6: Unit Mix */}
                            {listing.unitMixTable.length > 0 && (
                                <section className={cn(DETAIL_SECTION, "md:col-span-2")}>
                                    <div className="mb-4 flex items-center gap-2">
                                        <Building2 className="size-4 text-gray-900 dark:text-gray-100" />
                                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                            Unit Mix
                                            <span className="ml-1.5 text-sm font-normal text-gray-500">
                                                ({listing.unitMixTable.length} type{listing.unitMixTable.length !== 1 ? "s" : ""})
                                            </span>
                                        </h3>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-700/30">
                                                    <th className="px-3 py-2 text-left text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                                        Type
                                                    </th>
                                                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                                        Units
                                                    </th>
                                                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                                        Avg Rent
                                                    </th>
                                                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase">
                                                        Sq Ft
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {listing.unitMixTable.map((row) => (
                                                    <tr key={row.type} className="border-b border-gray-50 last:border-0 dark:border-gray-700/50">
                                                        <td className="px-3 py-2 font-medium text-gray-900 dark:text-gray-100">{row.type}</td>
                                                        <td className="px-3 py-2 text-right text-gray-700 tabular-nums dark:text-gray-300">
                                                            {row.units}
                                                        </td>
                                                        <td className="px-3 py-2 text-right text-gray-700 tabular-nums dark:text-gray-300">
                                                            {row.avgRent}
                                                        </td>
                                                        <td className="px-3 py-2 text-right text-gray-700 tabular-nums dark:text-gray-300">
                                                            {row.sqft}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )}

                            {/* Tile 7: Description */}
                            <section className={cn(DETAIL_SECTION, "md:col-span-2")}>
                                <h3 className={cn("mb-3", SECTION_TITLE)}>Description</h3>
                                <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">{listing.description}</p>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}
