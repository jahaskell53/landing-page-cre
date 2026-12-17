"use client";

import { useState } from "react";
import { Filter, MapPin, X } from "lucide-react";
import { PropertiesSidebar } from "@/app/(app)/analytics/map/properties-sidebar";
import { PropertyMap } from "@/components/application/map/property-map";
import { SegmentedControl } from "@/components/analytics/filters/segmented-control";
import { Button } from "@/components/ui/button";
import { ListingDetailPreviewModal, type PreviewListingDetail } from "./listing-detail-preview-modal";
import { usePreviewSelection } from "./preview-interaction";

const PHOTO_UNIVERSITY = "/mockups/listings/listing-1.webp";
const PHOTO_ALMA = "/mockups/listings/listing-2.webp";
const PHOTO_BRYANT = "/mockups/listings/listing-3.webp";
const PHOTO_PAGE_MILL = "/mockups/listings/listing-4.webp";
const PHOTO_EL_CAMINO = "/mockups/listings/listing-5.webp";

const SALES_LISTINGS: PreviewListingDetail[] = [
    {
        id: "preview-1",
        name: "421 University Ave",
        address: "Palo Alto, CA",
        neighborhood: "Downtown North",
        units: 32,
        price: "$5.8M",
        pricePerUnit: "$181,250",
        coordinates: [-122.161, 37.445],
        capRate: "5.0% cap",
        capRateInPlace: "5.0%",
        capRateProForma: "5.8%",
        noi: "$290,000 / yr",
        grm: "13.4x",
        yearBuilt: 1968,
        buildingSqFt: "24,800 SF",
        category: "Multifamily · Value-Add",
        headline: "32-Unit Core Downtown Multifamily",
        listedOn: "Nov 14, 2026",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_UNIVERSITY,
        unitMixRows: [
            { type: "Studio · 1 ba", units: 8, avgSqFt: "490 SF", rent: "$2,450", marketRent: "$2,725" },
            { type: "1 bd · 1 ba", units: 16, avgSqFt: "695 SF", rent: "$3,180", marketRent: "$3,550" },
            { type: "2 bd · 1 ba", units: 8, avgSqFt: "940 SF", rent: "$4,120", marketRent: "$4,525" },
        ],
    },
    {
        id: "preview-2",
        name: "855 Alma St",
        address: "Palo Alto, CA",
        neighborhood: "Professorville",
        units: 24,
        price: "$3.6M",
        pricePerUnit: "$150,000",
        coordinates: [-122.158, 37.439],
        capRate: "5.6% cap",
        capRateInPlace: "5.6%",
        capRateProForma: "6.3%",
        noi: "$201,600 / yr",
        grm: "12.6x",
        yearBuilt: 1964,
        buildingSqFt: "18,200 SF",
        category: "Multifamily · Garden",
        headline: "24-Unit Walk-to-Caltrain Apartments",
        listedOn: "Nov 4, 2026",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_ALMA,
        unitMixRows: [
            { type: "1 bd · 1 ba", units: 16, avgSqFt: "670 SF", rent: "$2,840", marketRent: "$3,150" },
            { type: "2 bd · 1.5 ba", units: 8, avgSqFt: "920 SF", rent: "$3,790", marketRent: "$4,180" },
        ],
    },
    {
        id: "preview-3",
        name: "525 Bryant St",
        address: "Palo Alto, CA",
        neighborhood: "Downtown Palo Alto",
        units: 18,
        price: "$2.9M",
        pricePerUnit: "$161,111",
        coordinates: [-122.162, 37.448],
        capRate: "5.2% cap",
        capRateInPlace: "5.2%",
        capRateProForma: "5.9%",
        noi: "$150,800 / yr",
        grm: "13.1x",
        yearBuilt: 1971,
        buildingSqFt: "14,100 SF",
        category: "Multifamily · Low-Rise",
        headline: "18-Unit Turnkey Downtown Asset",
        listedOn: "Oct 28, 2026",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_BRYANT,
        unitMixRows: [
            { type: "Studio · 1 ba", units: 6, avgSqFt: "465 SF", rent: "$2,320", marketRent: "$2,580" },
            { type: "1 bd · 1 ba", units: 8, avgSqFt: "680 SF", rent: "$3,050", marketRent: "$3,390" },
            { type: "2 bd · 2 ba", units: 4, avgSqFt: "980 SF", rent: "$4,210", marketRent: "$4,600" },
        ],
    },
    {
        id: "preview-4",
        name: "195 Page Mill Rd",
        address: "Palo Alto, CA",
        neighborhood: "Ventura",
        units: 16,
        price: "$3.2M",
        pricePerUnit: "$200,000",
        coordinates: [-122.148, 37.428],
        capRate: "4.9% cap",
        capRateInPlace: "4.9%",
        capRateProForma: "5.7%",
        noi: "$156,800 / yr",
        grm: "13.9x",
        yearBuilt: 1974,
        buildingSqFt: "13,440 SF",
        category: "Multifamily · Courtyard",
        headline: "16-Unit Renovated Courtyard Building",
        listedOn: "Oct 19, 2026",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_PAGE_MILL,
        unitMixRows: [
            { type: "1 bd · 1 ba", units: 10, avgSqFt: "710 SF", rent: "$3,100", marketRent: "$3,450" },
            { type: "2 bd · 2 ba", units: 6, avgSqFt: "1,020 SF", rent: "$4,350", marketRent: "$4,750" },
        ],
    },
    {
        id: "preview-5",
        name: "2500 El Camino Real",
        address: "Palo Alto, CA",
        neighborhood: "College Terrace",
        units: 22,
        price: "$4.1M",
        pricePerUnit: "$186,364",
        coordinates: [-122.128, 37.435],
        capRate: "5.3% cap",
        capRateInPlace: "5.3%",
        capRateProForma: "6.1%",
        noi: "$217,300 / yr",
        grm: "12.9x",
        yearBuilt: 1969,
        buildingSqFt: "17,900 SF",
        category: "Multifamily · Mixed-Use",
        headline: "22-Unit El Camino Corridor Multifamily",
        listedOn: "Nov 9, 2026",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_EL_CAMINO,
        unitMixRows: [
            { type: "Studio · 1 ba", units: 4, avgSqFt: "480 SF", rent: "$2,390", marketRent: "$2,650" },
            { type: "1 bd · 1 ba", units: 12, avgSqFt: "690 SF", rent: "$3,090", marketRent: "$3,425" },
            { type: "2 bd · 1 ba", units: 6, avgSqFt: "910 SF", rent: "$3,980", marketRent: "$4,380" },
        ],
    },
];

const RENT_LISTINGS: PreviewListingDetail[] = [
    {
        id: "rent-1",
        name: "421 University Ave",
        address: "Palo Alto, CA",
        neighborhood: "Downtown North",
        units: 32,
        price: "$3,450/mo",
        coordinates: [-122.161, 37.445],
        yearBuilt: 1968,
        buildingSqFt: "24,800 SF",
        category: "Multifamily",
        listedOn: "Dec 8, 2026",
        availableUnits: 4,
        concession: "2 weeks free on 12-mo lease",
        laundry: "In-unit washer / dryer",
        parking: "Covered garage ($125/mo)",
        walkScore: 94,
        listingSource: "zillow",
        thumbnailUrl: PHOTO_UNIVERSITY,
        unitMixRows: [
            { type: "Studio · 1 ba", units: 1, avgSqFt: "495 SF", rent: "$2,695/mo" },
            { type: "1 bd · 1 ba", units: 2, avgSqFt: "705 SF", rent: "$3,450/mo" },
            { type: "2 bd · 1 ba", units: 1, avgSqFt: "945 SF", rent: "$4,450/mo" },
        ],
    },
    {
        id: "rent-2",
        name: "855 Alma St",
        address: "Palo Alto, CA",
        neighborhood: "Professorville",
        units: 24,
        price: "$2,980/mo",
        coordinates: [-122.158, 37.439],
        yearBuilt: 1964,
        buildingSqFt: "18,200 SF",
        category: "Multifamily",
        listedOn: "Dec 5, 2026",
        availableUnits: 3,
        concession: "None",
        laundry: "Shared on-site",
        parking: "1 assigned carport included",
        walkScore: 89,
        listingSource: "zillow",
        thumbnailUrl: PHOTO_ALMA,
        unitMixRows: [
            { type: "1 bd · 1 ba", units: 2, avgSqFt: "670 SF", rent: "$2,980/mo" },
            { type: "2 bd · 1.5 ba", units: 1, avgSqFt: "920 SF", rent: "$3,950/mo" },
        ],
    },
    {
        id: "rent-3",
        name: "525 Bryant St",
        address: "Palo Alto, CA",
        neighborhood: "Downtown Palo Alto",
        units: 18,
        price: "$2,650/mo",
        coordinates: [-122.162, 37.448],
        yearBuilt: 1971,
        buildingSqFt: "14,100 SF",
        category: "Multifamily",
        listedOn: "Dec 11, 2026",
        availableUnits: 2,
        concession: "$500 move-in credit",
        laundry: "In-unit (renovated units)",
        parking: "Underground assigned",
        walkScore: 96,
        listingSource: "zillow",
        thumbnailUrl: PHOTO_BRYANT,
        unitMixRows: [
            { type: "Studio · 1 ba", units: 1, avgSqFt: "465 SF", rent: "$2,650/mo" },
            { type: "1 bd · 1 ba", units: 1, avgSqFt: "680 SF", rent: "$3,325/mo" },
        ],
    },
];

const PREVIEW_CENTER: [number, number] = [-122.143, 37.4419];
const PREVIEW_ZOOM = 11.5;

export function ListingsMapPreview() {
    const [source, setSource] = usePreviewSelection<"loopnet" | "zillow">("loopnet");
    const [vintage, setVintage] = usePreviewSelection<"Latest" | "Historical">("Latest");
    const [selectedSalesId, setSelectedSalesId] = usePreviewSelection<string>("preview-1");
    const [selectedRentId, setSelectedRentId] = usePreviewSelection<string>("rent-1");
    const [openListing, setOpenListing] = useState<PreviewListingDetail | null>(null);

    const isSales = source === "loopnet";
    const properties = isSales ? SALES_LISTINGS : RENT_LISTINGS;
    const selectedId = isSales ? selectedSalesId : selectedRentId;
    const onSelect = isSales ? setSelectedSalesId : setSelectedRentId;

    return (
        <div className="-m-6 flex min-h-[480px] flex-col">
            <div className="flex flex-shrink-0 flex-col gap-3 border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex w-full max-w-lg min-w-0 rounded-lg border border-input shadow-xs">
                    <div className="flex h-10 w-[min(38%,7rem)] shrink-0 items-center rounded-l-lg border-r bg-muted/30 px-3 text-sm text-gray-700 dark:text-gray-300">
                        City
                    </div>
                    <div className="flex min-h-10 min-w-0 flex-1 items-center gap-1.5 border-l border-input bg-transparent px-3 py-2 text-sm text-foreground">
                        <MapPin className="size-4 shrink-0 text-gray-400" />
                        <span className="min-w-0 flex-1 truncate">Palo Alto, CA</span>
                        <button type="button" className="shrink-0 text-muted-foreground hover:text-foreground" aria-label="Clear area">
                            <X className="size-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="relative flex min-h-0 flex-1 overflow-hidden">
                <PropertiesSidebar
                    properties={properties}
                    selectedId={selectedId}
                    loading={false}
                    totalCount={isSales ? 42 : 18}
                    onSelect={(id) => onSelect(String(id))}
                    disableLinks
                    className="hidden w-44 shrink-0 sm:flex lg:w-48"
                />

                <div className="relative min-h-0 min-w-0 flex-1">
                    <PropertyMap
                        properties={properties}
                        selectedId={selectedId}
                        className="absolute inset-0"
                        initialCenter={PREVIEW_CENTER}
                        initialZoom={PREVIEW_ZOOM}
                        disableLinks
                        onOpenProperty={(property) => {
                            const detail = properties.find((item) => String(item.id) === String(property.id));
                            if (detail) setOpenListing(detail);
                        }}
                    />
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
                        <Button type="button" variant="outline" size="icon" className="relative bg-background/95 shadow-sm backdrop-blur-sm">
                            <Filter className="size-4" />
                        </Button>
                        <SegmentedControl
                            size="sm"
                            ariaLabel="Listing type"
                            options={[
                                { value: "zillow", label: "Rent" },
                                { value: "loopnet", label: "Sales" },
                            ]}
                            value={source}
                            onChange={setSource}
                            className="bg-muted shadow-sm"
                        />
                        <SegmentedControl
                            size="sm"
                            ariaLabel="Listing vintage"
                            options={[
                                { value: "Latest", label: "Latest" },
                                { value: "Historical", label: "Historical" },
                            ]}
                            value={vintage}
                            onChange={setVintage}
                            className="bg-muted shadow-sm"
                        />
                    </div>
                </div>
            </div>

            <ListingDetailPreviewModal listing={openListing} onClose={() => setOpenListing(null)} />
        </div>
    );
}
