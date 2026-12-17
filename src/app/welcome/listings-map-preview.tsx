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
        coordinates: [-122.161, 37.445],
        capRate: "5.0% cap",
        squareFootage: "24,600 sq ft",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_UNIVERSITY,
        yearBuilt: 1968,
        sqft: "24,600 sq ft",
        pricePerDoor: "$181k",
        pricePerSqft: "$236",
        lotSize: "0.42 acres",
        zoning: "RM-40",
        propertyType: "Multifamily · Garden / Mid-Rise",
        listedDate: "Nov 14, 2026",
        capRateInPlace: "5.02%",
        capRateProForma: "6.15%",
        noi: "$291,160",
        proFormaNoi: "$356,700",
        occupancy: "96.9%",
        cocReturn: "6.4%",
        grm: "12.8x",
        omTitle: "OM PDF · 28 pages",
        brokers: [
            { name: "Daniel Cho", brokerage: "Marcus & Millichap" },
            { name: "Rachel Alvarez", brokerage: "Marcus & Millichap" },
        ],
        walkScore: 95,
        transitScore: 68,
        bikeScore: 94,
        locationNote: "Two blocks from University Ave dining and 0.4 mi to Palo Alto Caltrain.",
        unitMixTable: [
            { type: "Studio · 1 ba", units: 6, avgRent: "$2,495", sqft: "485 sq ft" },
            { type: "1 bd · 1 ba", units: 18, avgRent: "$3,180", sqft: "720 sq ft" },
            { type: "2 bd · 1.5 ba", units: 8, avgRent: "$4,125", sqft: "980 sq ft" },
        ],
        description:
            "Well-maintained 32-unit multifamily asset steps from Downtown Palo Alto retail and Caltrain. Eighteen units remain in classic condition with clear mark-to-market rent upside upon turn, supported by upgraded copper plumbing, dual-pane windows, and tuck-under parking.",
    },
    {
        id: "preview-2",
        name: "855 Alma St",
        address: "Palo Alto, CA",
        neighborhood: "Professorville",
        units: 24,
        price: "$3.6M",
        coordinates: [-122.158, 37.439],
        capRate: "5.6% cap",
        squareFootage: "17,900 sq ft",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_ALMA,
        yearBuilt: 1962,
        sqft: "17,900 sq ft",
        pricePerDoor: "$150k",
        pricePerSqft: "$201",
        lotSize: "0.34 acres",
        zoning: "RM-30",
        propertyType: "Multifamily · Courtyard",
        listedDate: "Nov 22, 2026",
        capRateInPlace: "5.60%",
        capRateProForma: "6.45%",
        noi: "$201,600",
        proFormaNoi: "$232,200",
        occupancy: "95.8%",
        cocReturn: "6.9%",
        grm: "11.9x",
        omTitle: "OM PDF · 22 pages",
        brokers: [{ name: "Hannah Brooks", brokerage: "CBRE" }],
        walkScore: 91,
        transitScore: 66,
        bikeScore: 96,
        locationNote: "Professorville corridor with direct bike access to Stanford and Caltrain.",
        unitMixTable: [
            { type: "1 bd · 1 ba", units: 16, avgRent: "$2,940", sqft: "695 sq ft" },
            { type: "2 bd · 1 ba", units: 8, avgRent: "$3,790", sqft: "910 sq ft" },
        ],
        description:
            "Classic 24-unit courtyard building in Professorville offered at an attractive $150k/door basis. Nine renovated units demonstrate achieved rents 16% above legacy leases, with on-site laundry, covered carports, and private storage lockers.",
    },
    {
        id: "preview-3",
        name: "525 Bryant St",
        address: "Palo Alto, CA",
        neighborhood: "University South",
        units: 18,
        price: "$2.9M",
        coordinates: [-122.162, 37.448],
        capRate: "5.2% cap",
        squareFootage: "13,800 sq ft",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_BRYANT,
        yearBuilt: 1971,
        sqft: "13,800 sq ft",
        pricePerDoor: "$161k",
        pricePerSqft: "$210",
        lotSize: "0.28 acres",
        zoning: "RM-30",
        propertyType: "Multifamily · Low-Rise",
        listedDate: "Dec 1, 2026",
        capRateInPlace: "5.20%",
        capRateProForma: "6.05%",
        noi: "$150,800",
        proFormaNoi: "$175,450",
        occupancy: "100.0%",
        cocReturn: "6.1%",
        grm: "12.4x",
        omTitle: "OM PDF · 19 pages",
        brokers: [
            { name: "Kevin Patel", brokerage: "Colliers" },
            { name: "Maya Lin", brokerage: "Colliers" },
        ],
        walkScore: 94,
        transitScore: 69,
        bikeScore: 95,
        locationNote: "Quiet tree-lined Bryant St bicycle boulevard just off University Ave.",
        unitMixTable: [
            { type: "Studio · 1 ba", units: 4, avgRent: "$2,395", sqft: "460 sq ft" },
            { type: "1 bd · 1 ba", units: 10, avgRent: "$3,050", sqft: "715 sq ft" },
            { type: "2 bd · 2 ba", units: 4, avgRent: "$4,050", sqft: "1,020 sq ft" },
        ],
        description:
            "Fully occupied 18-unit apartment building on Palo Alto's Bryant Street bike boulevard. Recent capital improvements include a 2024 roof replacement, seismic soft-story retrofit completion, and exterior paint.",
    },
    {
        id: "preview-4",
        name: "195 Page Mill Rd",
        address: "Palo Alto, CA",
        neighborhood: "Evergreen Park",
        units: 16,
        price: "$3.2M",
        coordinates: [-122.148, 37.428],
        capRate: "4.9% cap",
        squareFootage: "12,900 sq ft",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_PAGE_MILL,
        yearBuilt: 1966,
        sqft: "12,900 sq ft",
        pricePerDoor: "$200k",
        pricePerSqft: "$248",
        lotSize: "0.31 acres",
        zoning: "RM-40",
        propertyType: "Multifamily · Garden",
        listedDate: "Dec 4, 2026",
        capRateInPlace: "4.90%",
        capRateProForma: "5.85%",
        noi: "$156,800",
        proFormaNoi: "$187,200",
        occupancy: "93.8%",
        cocReturn: "5.9%",
        grm: "13.1x",
        omTitle: "OM PDF · 24 pages",
        brokers: [{ name: "Owen Gallagher", brokerage: "Newmark" }],
        walkScore: 86,
        transitScore: 63,
        bikeScore: 93,
        locationNote: "0.3 mi from California Ave Caltrain and Stanford Research Park.",
        unitMixTable: [
            { type: "1 bd · 1 ba", units: 10, avgRent: "$3,120", sqft: "735 sq ft" },
            { type: "2 bd · 1.5 ba", units: 6, avgRent: "$3,980", sqft: "925 sq ft" },
        ],
        description:
            "16-unit Evergreen Park multifamily community walking distance to California Avenue Caltrain and Stanford Research Park employers. Generous floor plans with private patios/balconies and strong tenant retention.",
    },
    {
        id: "preview-5",
        name: "2500 El Camino Real",
        address: "Palo Alto, CA",
        neighborhood: "Southgate",
        units: 22,
        price: "$4.1M",
        coordinates: [-122.128, 37.435],
        capRate: "5.3% cap",
        squareFootage: "17,200 sq ft",
        listingSource: "loopnet",
        thumbnailUrl: PHOTO_EL_CAMINO,
        yearBuilt: 1974,
        sqft: "17,200 sq ft",
        pricePerDoor: "$186k",
        pricePerSqft: "$238",
        lotSize: "0.39 acres",
        zoning: "CN / RM-30",
        propertyType: "Multifamily · Mixed-Use",
        listedDate: "Dec 8, 2026",
        capRateInPlace: "5.30%",
        capRateProForma: "6.20%",
        noi: "$217,300",
        proFormaNoi: "$254,200",
        occupancy: "95.5%",
        cocReturn: "6.5%",
        grm: "12.2x",
        omTitle: "OM PDF · 26 pages",
        brokers: [
            { name: "Claire Bennett", brokerage: "JLL" },
            { name: "Trevor Kim", brokerage: "JLL" },
        ],
        walkScore: 84,
        transitScore: 61,
        bikeScore: 90,
        locationNote: "Prime El Camino Real frontage with quick access to Midtown and Hwy 101.",
        unitMixTable: [
            { type: "1 bd · 1 ba", units: 14, avgRent: "$3,095", sqft: "710 sq ft" },
            { type: "2 bd · 2 ba", units: 8, avgRent: "$4,025", sqft: "960 sq ft" },
        ],
        description:
            "22-unit multifamily asset along the El Camino Real corridor with separately metered gas/electric, updated common areas, and strong submarket rent growth driven by nearby tech campuses.",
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
        squareFootage: "745 sq ft",
        listingSource: "zillow",
        thumbnailUrl: PHOTO_UNIVERSITY,
        yearBuilt: 1968,
        sqft: "745 sq ft",
        propertyType: "Apartment",
        listedDate: "Dec 10, 2026",
        bedsBaths: "1 bd · 1.0 ba",
        availableDate: "Immediate",
        laundry: "In-unit washer/dryer",
        parking: "1 assigned covered space",
        cooling: "Central A/C & heat",
        appliances: "Stainless steel, dishwasher, quartz counters",
        petPolicy: "Cats & small dogs ok",
        grades: [
            {
                label: "Condition",
                code: "C2",
                score: "5 / 6 ★",
                rationale: "Fresh paint, wide-plank flooring, and zero visible wear across kitchen and bath.",
            },
            {
                label: "Quality",
                code: "Q3",
                score: "4 / 6 ★",
                rationale: "Quartz counters, stainless appliances, and recessed lighting on a standard layout.",
            },
            {
                label: "Amenities",
                code: "A2",
                score: "4 / 5 ★",
                rationale: "In-unit laundry, central A/C, covered parking, and landscaped courtyard.",
            },
        ],
        walkScore: 95,
        transitScore: 68,
        bikeScore: 94,
        locationNote: "Steps from University Ave dining, grocery, and Palo Alto Caltrain.",
        unitMixTable: [
            { type: "Studio · 1 ba", units: 6, avgRent: "$2,595", sqft: "485 sq ft" },
            { type: "1 bd · 1 ba", units: 18, avgRent: "$3,450", sqft: "745 sq ft" },
            { type: "2 bd · 1.5 ba", units: 8, avgRent: "$4,350", sqft: "980 sq ft" },
        ],
        description:
            "Newly remodeled 1-bedroom apartment in the heart of Downtown Palo Alto featuring quartz kitchen countertops, stainless steel appliances, in-unit laundry, and a private balcony.",
    },
    {
        id: "rent-2",
        name: "855 Alma St",
        address: "Palo Alto, CA",
        neighborhood: "Professorville",
        units: 24,
        price: "$2,980/mo",
        coordinates: [-122.158, 37.439],
        squareFootage: "695 sq ft",
        listingSource: "zillow",
        thumbnailUrl: PHOTO_ALMA,
        yearBuilt: 1962,
        sqft: "695 sq ft",
        propertyType: "Apartment",
        listedDate: "Dec 11, 2026",
        bedsBaths: "1 bd · 1.0 ba",
        availableDate: "Jan 1, 2027",
        laundry: "Shared on-site",
        parking: "Covered carport",
        cooling: "Wall A/C & radiant heat",
        appliances: "Updated stainless range & dishwasher",
        petPolicy: "Cats allowed",
        grades: [
            {
                label: "Condition",
                code: "C3",
                score: "4 / 6 ★",
                rationale: "Clean, well-kept interior with refreshed flooring and lightly worn bath tile.",
            },
            {
                label: "Quality",
                code: "Q3",
                score: "4 / 6 ★",
                rationale: "Stone counters and updated cabinetry in a classic mid-century courtyard plan.",
            },
            {
                label: "Amenities",
                code: "A3",
                score: "3 / 5 ★",
                rationale: "Covered carport, private storage locker, and shared on-site laundry.",
            },
        ],
        walkScore: 91,
        transitScore: 66,
        bikeScore: 96,
        locationNote: "Professorville courtyard building minutes from Stanford and Caltrain.",
        unitMixTable: [
            { type: "1 bd · 1 ba", units: 16, avgRent: "$2,980", sqft: "695 sq ft" },
            { type: "2 bd · 1 ba", units: 8, avgRent: "$3,850", sqft: "910 sq ft" },
        ],
        description:
            "Bright courtyard-facing 1-bedroom residence in Professorville with updated kitchen counters, hardwood-style flooring, covered carport parking, and dedicated storage.",
    },
    {
        id: "rent-3",
        name: "525 Bryant St",
        address: "Palo Alto, CA",
        neighborhood: "University South",
        units: 18,
        price: "$2,650/mo",
        coordinates: [-122.162, 37.448],
        squareFootage: "510 sq ft",
        listingSource: "zillow",
        thumbnailUrl: PHOTO_BRYANT,
        yearBuilt: 1971,
        sqft: "510 sq ft",
        propertyType: "Apartment",
        listedDate: "Dec 12, 2026",
        bedsBaths: "Studio · 1.0 ba",
        availableDate: "Immediate",
        laundry: "Shared on-site",
        parking: "Assigned off-street",
        cooling: "Forced air heat",
        appliances: "Electric range, refrigerator, microwave",
        petPolicy: "No pets",
        grades: [
            {
                label: "Condition",
                code: "C3",
                score: "4 / 6 ★",
                rationale: "Move-in ready studio with recent paint and clean kitchen/bath finishes.",
            },
            {
                label: "Quality",
                code: "Q4",
                score: "3 / 6 ★",
                rationale: "Standard builder-grade cabinets and laminate counters in good repair.",
            },
            {
                label: "Amenities",
                code: "A3",
                score: "3 / 5 ★",
                rationale: "Off-street parking, bike storage, and on-site laundry facility.",
            },
        ],
        walkScore: 94,
        transitScore: 69,
        bikeScore: 95,
        locationNote: "Tree-lined Bryant St bike boulevard two blocks south of University Ave.",
        unitMixTable: [
            { type: "Studio · 1 ba", units: 4, avgRent: "$2,650", sqft: "510 sq ft" },
            { type: "1 bd · 1 ba", units: 10, avgRent: "$3,150", sqft: "715 sq ft" },
            { type: "2 bd · 2 ba", units: 4, avgRent: "$4,150", sqft: "1,020 sq ft" },
        ],
        description:
            "Efficient, sun-filled studio on the Bryant Street bike boulevard with generous closet space, assigned off-street parking, and immediate access to Downtown Palo Alto.",
    },
    {
        id: "rent-4",
        name: "195 Page Mill Rd",
        address: "Palo Alto, CA",
        neighborhood: "Evergreen Park",
        units: 16,
        price: "$3,120/mo",
        coordinates: [-122.148, 37.428],
        squareFootage: "735 sq ft",
        listingSource: "zillow",
        thumbnailUrl: PHOTO_PAGE_MILL,
        yearBuilt: 1966,
        sqft: "735 sq ft",
        propertyType: "Apartment",
        listedDate: "Dec 13, 2026",
        bedsBaths: "1 bd · 1.0 ba",
        availableDate: "Immediate",
        laundry: "In-unit washer/dryer",
        parking: "1 assigned carport space",
        cooling: "Central A/C & heat",
        appliances: "Stainless steel, dishwasher, quartz counters",
        petPolicy: "Cats & small dogs ok",
        grades: [
            {
                label: "Condition",
                code: "C2",
                score: "5 / 6 ★",
                rationale: "Recently renovated interior with fresh paint, wide-plank flooring, and updated bath fixtures.",
            },
            {
                label: "Quality",
                code: "Q3",
                score: "4 / 6 ★",
                rationale: "Quartz kitchen counters, stainless appliances, and clean modern cabinetry.",
            },
            {
                label: "Amenities",
                code: "A2",
                score: "4 / 5 ★",
                rationale: "Private patio, in-unit laundry, central A/C, and covered carport parking.",
            },
        ],
        walkScore: 86,
        transitScore: 63,
        bikeScore: 93,
        locationNote: "0.3 mi from California Ave Caltrain and Stanford Research Park.",
        unitMixTable: [
            { type: "1 bd · 1 ba", units: 10, avgRent: "$3,120", sqft: "735 sq ft" },
            { type: "2 bd · 1.5 ba", units: 6, avgRent: "$3,980", sqft: "925 sq ft" },
        ],
        description:
            "Updated 1-bedroom apartment in Evergreen Park walking distance to California Avenue Caltrain and Stanford Research Park, featuring a private patio, in-unit laundry, and assigned covered parking.",
    },
];

// Zoomed past PropertyMap's clusterMaxZoom (11) so every listing dot renders individually.
const PREVIEW_CENTER: [number, number] = [-122.148, 37.441];
const PREVIEW_ZOOM = 12.8;

export function ListingsMapPreview() {
    const [source, setSource] = usePreviewSelection<"loopnet" | "zillow">("loopnet");
    const [vintage, setVintage] = usePreviewSelection<"Latest" | "Historical">("Latest");
    // Default to 195 Page Mill Rd (lower-center) so the open popup sits cleanly inside the map frame.
    const [selectedSalesId, setSelectedSalesId] = usePreviewSelection<string>("preview-4");
    const [selectedRentId, setSelectedRentId] = usePreviewSelection<string>("rent-4");
    const [modalListing, setModalListing] = useState<PreviewListingDetail | null>(null);

    const isSales = source === "loopnet";
    const properties = isSales ? SALES_LISTINGS : RENT_LISTINGS;
    const selectedId = isSales ? selectedSalesId : selectedRentId;
    const onSelect = isSales ? setSelectedSalesId : setSelectedRentId;

    const handleOpenDetail = (propertyId: string | number) => {
        const match = properties.find((p) => String(p.id) === String(propertyId));
        if (match) setModalListing(match);
    };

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
                        preserveZoomOnSelect
                        onSelectProperty={(property) => onSelect(String(property.id))}
                        onOpenDetail={(property) => handleOpenDetail(property.id)}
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

            <ListingDetailPreviewModal listing={modalListing} onClose={() => setModalListing(null)} />
        </div>
    );
}
