"use client";

import { useEffect } from "react";
import { Building2, DollarSign, FileText, Home, MapPin, X } from "lucide-react";
import { createPortal } from "react-dom";
import type { Property } from "@/components/application/map/property-map";
import { cn } from "@/lib/utils";

export interface PreviewUnitMixDetailRow {
    type: string;
    units: number;
    avgSqFt: string;
    rent: string;
    marketRent?: string;
}

export interface PreviewListingDetail extends Property {
    neighborhood: string;
    yearBuilt: number;
    buildingSqFt: string;
    category: string;
    listedOn: string;
    headline?: string;
    pricePerUnit?: string;
    capRateInPlace?: string;
    capRateProForma?: string;
    grm?: string;
    noi?: string;
    walkScore?: number;
    laundry?: string;
    parking?: string;
    concession?: string;
    availableUnits?: number;
    unitMixRows: PreviewUnitMixDetailRow[];
}

const DETAIL_CARD = "rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-white/10 dark:bg-gray-800";
const SECTION_TITLE = "mb-4 flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-gray-50";

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-baseline justify-between gap-4">
            <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
            <dd className="text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">{value}</dd>
        </div>
    );
}

/**
 * Interactive property detail modal for the landing-page listings preview.
 * Mirrors the in-app PropertyDetailModal layout without requiring live API fetches.
 */
export function ListingDetailPreviewModal({ listing, onClose }: { listing: PreviewListingDetail | null; onClose: () => void }) {
    useEffect(() => {
        if (!listing) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [listing, onClose]);

    if (!listing || typeof document === "undefined") return null;

    const isSales = listing.listingSource !== "zillow";

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-listing-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/45 p-0 backdrop-blur-[2px] sm:p-4"
            onClick={onClose}
        >
            <div
                className="relative flex h-dvh max-h-dvh w-full flex-col overflow-hidden bg-gray-50 shadow-2xl sm:h-auto sm:max-h-[min(90dvh,90vh)] sm:max-w-4xl sm:rounded-2xl sm:border sm:border-gray-200 dark:bg-gray-900 sm:dark:border-gray-800"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close property details"
                    className="absolute top-3.5 right-3.5 z-30 flex size-8 cursor-pointer items-center justify-center rounded-full border border-gray-200/80 bg-white/90 text-gray-500 shadow-xs transition-colors hover:bg-gray-100 hover:text-gray-900 dark:border-white/10 dark:bg-gray-800/90 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-100"
                >
                    <X className="size-4" />
                </button>

                <div className="flex min-h-0 flex-1 flex-col overflow-auto">
                    {/* Sticky frosted header matching PropertyDetailLayout */}
                    <div className="sticky top-0 z-20 flex-shrink-0 border-b border-gray-200/70 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-gray-900/85">
                        <div className="mx-auto w-full max-w-4xl px-4 py-3.5 pr-14 sm:px-6 sm:py-4 sm:pr-16">
                            <h2
                                id="preview-listing-modal-title"
                                className="text-lg font-semibold tracking-tight text-balance text-gray-900 sm:text-xl dark:text-gray-50"
                            >
                                {listing.name}
                            </h2>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-gray-500 dark:text-gray-400">
                                <MapPin className="size-3.5" />
                                <span>{listing.address}</span>
                                <span>· {listing.neighborhood}</span>
                            </p>
                            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                                <span
                                    className={cn(
                                        "rounded-full px-2.5 py-1 text-xs font-medium",
                                        isSales
                                            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300"
                                            : "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
                                    )}
                                >
                                    {isSales ? "LoopNet Sale" : "Zillow Rental"}
                                </span>
                                {isSales && (listing.capRateInPlace || listing.capRate) && (
                                    <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                                        <span className="text-sm font-bold text-gray-900 tabular-nums dark:text-gray-100">
                                            {listing.capRateInPlace ?? listing.capRate}
                                        </span>
                                        <span className="ml-1.5 text-xs text-gray-500 dark:text-gray-400">Cap Rate (in-place)</span>
                                    </div>
                                )}
                                {!isSales && (
                                    <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                                        <span className="text-sm font-bold text-gray-900 tabular-nums dark:text-gray-100">{listing.price}</span>
                                        <span className="ml-1.5 text-xs text-gray-500 dark:text-gray-400">Avg Asking Rent</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Hero photo */}
                    <div className="mx-auto w-full max-w-4xl min-w-0 px-4 pt-4 sm:px-6 sm:pt-5">
                        <div className="overflow-hidden rounded-2xl bg-gray-200 shadow-sm dark:bg-gray-800">
                            {listing.thumbnailUrl ? (
                                <img
                                    src={listing.thumbnailUrl}
                                    alt={listing.name}
                                    className="aspect-[16/9] max-h-[300px] w-full object-cover"
                                />
                            ) : (
                                <div className="flex aspect-[16/9] max-h-[300px] items-center justify-center">
                                    <Building2 className="size-14 text-gray-400" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Detail cards */}
                    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <section className={DETAIL_CARD}>
                                <h3 className={SECTION_TITLE}>
                                    <Home className="size-4" />
                                    Overview
                                </h3>
                                <dl className="space-y-3 text-sm">
                                    <DetailRow label={isSales ? "Asking Price" : "Avg Asking Rent"} value={listing.price} />
                                    {listing.units ? <DetailRow label="Total Units" value={`${listing.units} units`} /> : null}
                                    {isSales && listing.pricePerUnit ? <DetailRow label="Price / Door" value={listing.pricePerUnit} /> : null}
                                    <DetailRow label="Building Sq Ft" value={listing.buildingSqFt} />
                                    <DetailRow label="Year Built" value={String(listing.yearBuilt)} />
                                    <DetailRow label="Category" value={listing.category} />
                                    <DetailRow label="Listed On" value={listing.listedOn} />
                                </dl>
                            </section>

                            {isSales ? (
                                <section className={DETAIL_CARD}>
                                    <h3 className={SECTION_TITLE}>
                                        <FileText className="size-4" />
                                        OM Stats
                                    </h3>
                                    <dl className="space-y-3 text-sm">
                                        {listing.headline ? <DetailRow label="Headline" value={listing.headline} /> : null}
                                        {listing.capRateInPlace ? <DetailRow label="Cap Rate (in-place)" value={listing.capRateInPlace} /> : null}
                                        {listing.capRateProForma ? <DetailRow label="Cap Rate (pro forma)" value={listing.capRateProForma} /> : null}
                                        {listing.noi ? <DetailRow label="In-Place NOI" value={listing.noi} /> : null}
                                        {listing.grm ? <DetailRow label="GRM" value={listing.grm} /> : null}
                                        <DetailRow label="Submarket" value={listing.neighborhood} />
                                    </dl>
                                </section>
                            ) : (
                                <section className={DETAIL_CARD}>
                                    <h3 className={SECTION_TITLE}>
                                        <DollarSign className="size-4" />
                                        Building &amp; Leasing
                                    </h3>
                                    <dl className="space-y-3 text-sm">
                                        {listing.availableUnits != null ? (
                                            <DetailRow label="Available Now" value={`${listing.availableUnits} units`} />
                                        ) : null}
                                        {listing.concession ? <DetailRow label="Concessions" value={listing.concession} /> : null}
                                        {listing.laundry ? <DetailRow label="Laundry" value={listing.laundry} /> : null}
                                        {listing.parking ? <DetailRow label="Parking" value={listing.parking} /> : null}
                                        {listing.walkScore != null ? <DetailRow label="Walk Score" value={`${listing.walkScore} / 100`} /> : null}
                                        <DetailRow label="Submarket" value={listing.neighborhood} />
                                    </dl>
                                </section>
                            )}

                            <section className={cn(DETAIL_CARD, "md:col-span-2")}>
                                <h3 className={SECTION_TITLE}>
                                    <Building2 className="size-4" />
                                    {isSales ? "Unit Mix" : "Available Unit Mix"}
                                </h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                                <th className="pb-2 text-left font-medium">Type</th>
                                                <th className="pb-2 text-right font-medium">Units</th>
                                                <th className="pb-2 text-right font-medium">Avg Sq Ft</th>
                                                <th className="pb-2 text-right font-medium">{isSales ? "In-Place Rent" : "Asking Rent"}</th>
                                                {isSales && <th className="pb-2 text-right font-medium">Market Rent</th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                                            {listing.unitMixRows.map((row) => (
                                                <tr key={row.type}>
                                                    <td className="py-2.5 font-medium text-gray-900 dark:text-gray-100">{row.type}</td>
                                                    <td className="py-2.5 text-right text-gray-600 tabular-nums dark:text-gray-300">{row.units}</td>
                                                    <td className="py-2.5 text-right text-gray-600 tabular-nums dark:text-gray-300">{row.avgSqFt}</td>
                                                    <td className="py-2.5 text-right font-medium text-gray-900 tabular-nums dark:text-gray-100">{row.rent}</td>
                                                    {isSales && (
                                                        <td className="py-2.5 text-right font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                                                            {row.marketRent ?? "—"}
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}
