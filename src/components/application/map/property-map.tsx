"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { createRoot } from "react-dom/client";
import { useMapboxStyle } from "@/hooks/use-mapbox-style";
import { PropertyPopupContent } from "./property-popup-content";

import { MAPBOX_TOKEN } from "@/lib/mapbox-token";

mapboxgl.accessToken = MAPBOX_TOKEN;

export type ListingSource = "loopnet" | "zillow";

export interface UnitMixRow {
    beds: number | null;
    baths: number | null;
    count: number;
    avgPrice: number | null;
}

export interface Property {
    id: string | number;
    name: string;
    address: string;
    location?: string | null;
    units?: number | null;
    price: string;
    coordinates: [number, number];
    thumbnailUrl?: string | null;
    capRate?: string | null;
    squareFootage?: string | null;
    listingSource?: ListingSource | null;
    isReit?: boolean;
    unitMix?: UnitMixRow[];
    buildingZpid?: string | null;
}

export type MapBounds = { north: number; south: number; east: number; west: number };

export function getPropertyListingHref(property: Pick<Property, "id" | "isReit" | "buildingZpid">): string | undefined {
    if (String(property.id).startsWith("preview-")) return undefined;
    if (property.isReit && property.buildingZpid) return `/analytics/building/${encodeURIComponent(property.buildingZpid)}`;
    return `/analytics/listings/${property.id}`;
}

interface MapProps {
    className?: string;
    properties: Property[];
    selectedId?: string | number | null;
    initialCenter?: [number, number];
    initialZoom?: number;
    fitBoundsTarget?: MapBounds | null;
    boundaryGeoJSON?: string | null;
    addressPin?: [number, number] | null;
    onBoundsChange?: (bounds: MapBounds) => void;
    onViewChange?: (lat: number, lng: number, zoom: number) => void;
    /** When true, popups are not links — used by the landing-page listings mockup. */
    disableLinks?: boolean;
    /** Called when the user clicks a popup card to open its full detail modal. */
    onOpenDetail?: (property: Property) => void;
    /** Called when the user clicks an unclustered dot on the map. */
    onSelectProperty?: (property: Property) => void;
    /** When true, external selection keeps the current zoom so sibling dots stay visible. */
    preserveZoomOnSelect?: boolean;
}

const BOUNDARY_SOURCE = "area-boundary";
const BOUNDARY_FILL = "area-boundary-fill";
const BOUNDARY_LINE = "area-boundary-line";
const PROPERTIES_SOURCE = "properties";
const CLUSTER_LAYER = "clusters";
const CLUSTER_COUNT_LAYER = "cluster-count";
const UNCLUSTERED_LAYER = "unclustered-point";

function propertiesToGeoJSON(properties: Property[]): GeoJSON.FeatureCollection {
    return {
        type: "FeatureCollection",
        features: properties.map((p) => ({
            type: "Feature",
            geometry: { type: "Point", coordinates: p.coordinates },
            properties: {
                id: p.id,
                name: p.name,
                address: p.address,
                price: p.price,
                units: p.units ?? null,
                capRate: p.capRate ?? null,
                squareFootage: p.squareFootage ?? null,
                thumbnailUrl: p.thumbnailUrl ?? null,
                listingSource: p.listingSource ?? null,
                isReit: p.isReit ?? false,
                unitMix: JSON.stringify(p.unitMix ?? []),
                buildingZpid: p.buildingZpid ?? null,
            },
        })),
    };
}

export const PropertyMap = ({
    className,
    properties,
    selectedId,
    initialCenter,
    initialZoom,
    fitBoundsTarget,
    boundaryGeoJSON,
    addressPin,
    onBoundsChange,
    onViewChange,
    disableLinks = false,
    onOpenDetail,
    onSelectProperty,
    preserveZoomOnSelect = false,
}: MapProps) => {
    const mapStyle = useMapboxStyle("standard");
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<mapboxgl.Map | null>(null);
    const popup = useRef<mapboxgl.Popup | null>(null);
    const popupRoot = useRef<ReturnType<typeof createRoot> | null>(null);
    const popupContainer = useRef<HTMLDivElement | null>(null);
    const addressMarker = useRef<mapboxgl.Marker | null>(null);
    const onBoundsChangeRef = useRef(onBoundsChange);
    const onViewChangeRef = useRef(onViewChange);
    const propertiesRef = useRef(properties);
    const selectedIdRef = useRef(selectedId);
    const disableLinksRef = useRef(disableLinks);
    const onOpenDetailRef = useRef(onOpenDetail);
    const onSelectPropertyRef = useRef(onSelectProperty);
    const preserveZoomOnSelectRef = useRef(preserveZoomOnSelect);
    const mapLoadedRef = useRef(false);

    useEffect(() => {
        onBoundsChangeRef.current = onBoundsChange;
    });
    useEffect(() => {
        onViewChangeRef.current = onViewChange;
    });
    useEffect(() => {
        propertiesRef.current = properties;
    });
    useEffect(() => {
        selectedIdRef.current = selectedId;
    });
    useEffect(() => {
        disableLinksRef.current = disableLinks;
    });
    useEffect(() => {
        onOpenDetailRef.current = onOpenDetail;
    });
    useEffect(() => {
        onSelectPropertyRef.current = onSelectProperty;
    });
    useEffect(() => {
        preserveZoomOnSelectRef.current = preserveZoomOnSelect;
    });

    const openPopupForProperty = (m: mapboxgl.Map, property: Property) => {
        if (!popupContainer.current) {
            popupContainer.current = document.createElement("div");
        }
        if (!popupRoot.current) {
            popupRoot.current = createRoot(popupContainer.current);
        }

        const popupHref = disableLinksRef.current ? undefined : getPropertyListingHref(property);
        const onOpen = onOpenDetailRef.current ? () => onOpenDetailRef.current?.(property) : undefined;

        popupRoot.current.render(
            <PropertyPopupContent
                name={property.name}
                address={property.address}
                price={property.price}
                units={property.units}
                capRate={property.capRate}
                squareFootage={property.squareFootage}
                thumbnailUrl={property.thumbnailUrl}
                isReit={property.isReit}
                unitMix={property.unitMix}
                href={popupHref}
                onOpen={onOpen}
            />,
        );

        if (popup.current) popup.current.remove();
        popup.current = new mapboxgl.Popup({ offset: 12, className: "property-popup", closeButton: false, focusAfterOpen: false })
            .setLngLat(property.coordinates)
            .setDOMContent(popupContainer.current)
            .addTo(m);
    };

    // fitBounds
    useEffect(() => {
        if (!fitBoundsTarget || !map.current) return;
        const { west, south, east, north } = fitBoundsTarget;
        map.current.fitBounds(
            [
                [west, south],
                [east, north],
            ],
            { padding: 40, duration: 600 },
        );
    }, [fitBoundsTarget]);

    // Boundary GeoJSON overlay
    useEffect(() => {
        if (!map.current) return;
        const apply = () => {
            const m = map.current;
            if (!m) return;
            if (!boundaryGeoJSON) {
                if (m.getLayer(BOUNDARY_LINE)) m.removeLayer(BOUNDARY_LINE);
                if (m.getLayer(BOUNDARY_FILL)) m.removeLayer(BOUNDARY_FILL);
                if (m.getSource(BOUNDARY_SOURCE)) m.removeSource(BOUNDARY_SOURCE);
                return;
            }
            const data: GeoJSON.Feature = { type: "Feature", geometry: JSON.parse(boundaryGeoJSON), properties: {} };
            if (m.getSource(BOUNDARY_SOURCE)) {
                (m.getSource(BOUNDARY_SOURCE) as mapboxgl.GeoJSONSource).setData(data);
            } else {
                m.addSource(BOUNDARY_SOURCE, { type: "geojson", data });
                m.addLayer({
                    id: BOUNDARY_FILL,
                    type: "fill",
                    source: BOUNDARY_SOURCE,
                    paint: { "fill-color": "#3b82f6", "fill-opacity": 0.08 },
                });
                m.addLayer({
                    id: BOUNDARY_LINE,
                    type: "line",
                    source: BOUNDARY_SOURCE,
                    paint: { "line-color": "#3b82f6", "line-width": 2, "line-opacity": 0.6 },
                });
            }
        };
        if (map.current.isStyleLoaded()) {
            apply();
        } else {
            map.current.once("load", apply);
        }
    }, [boundaryGeoJSON]);

    // Address pin marker
    useEffect(() => {
        if (!map.current) return;
        if (addressMarker.current) {
            addressMarker.current.remove();
            addressMarker.current = null;
        }
        if (!addressPin) return;
        const el = document.createElement("div");
        el.style.cssText =
            "width:28px;height:38px;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 38'%3E%3Cellipse cx='14' cy='35' rx='6' ry='3' fill='rgba(0,0,0,0.18)'/%3E%3Cpath d='M14 2C8.48 2 4 6.48 4 12c0 7.25 10 22 10 22S24 19.25 24 12c0-5.52-4.48-10-10-10z' fill='%232563eb'/%3E%3Ccircle cx='14' cy='12' r='4' fill='white'/%3E%3C/svg%3E\") center/contain no-repeat;cursor:default;";
        addressMarker.current = new mapboxgl.Marker({ element: el, anchor: "bottom" }).setLngLat(addressPin).addTo(map.current);
    }, [addressPin]);

    // Map initialisation (recreate when theme style changes)
    useEffect(() => {
        if (!mapContainer.current || !MAPBOX_TOKEN) return;

        const previousCenter = map.current?.getCenter();
        const previousZoom = map.current?.getZoom();

        popup.current?.remove();
        popupRoot.current?.unmount();
        popupRoot.current = null;
        popupContainer.current = null;
        addressMarker.current?.remove();
        addressMarker.current = null;
        map.current?.remove();
        map.current = null;

        const m = new mapboxgl.Map({
            container: mapContainer.current,
            style: mapStyle,
            center: previousCenter ? [previousCenter.lng, previousCenter.lat] : (initialCenter ?? [-122.4194, 37.7749]),
            zoom: previousZoom ?? initialZoom ?? 10,
        });
        map.current = m;

        m.addControl(new mapboxgl.NavigationControl(), "top-right");

        const reportBounds = () => {
            const b = m.getBounds()!;
            onBoundsChangeRef.current?.({
                north: b.getNorth(),
                south: b.getSouth(),
                east: b.getEast(),
                west: b.getWest(),
            });
            const center = m.getCenter();
            onViewChangeRef.current?.(center.lat, center.lng, m.getZoom());
        };

        m.on("moveend", reportBounds);

        m.on("load", () => {
            mapLoadedRef.current = true;
            m.resize();
            reportBounds();

            // Add clustered GeoJSON source
            m.addSource(PROPERTIES_SOURCE, {
                type: "geojson",
                data: propertiesToGeoJSON(propertiesRef.current),
                cluster: true,
                clusterMaxZoom: 11,
                clusterRadius: 50,
            });

            // Cluster circles
            m.addLayer({
                id: CLUSTER_LAYER,
                type: "circle",
                source: PROPERTIES_SOURCE,
                filter: ["has", "point_count"],
                paint: {
                    "circle-color": ["step", ["get", "point_count"], "#0ea5e9", 10, "#f97316", 50, "#ef4444"],
                    "circle-radius": ["step", ["get", "point_count"], 16, 10, 24, 50, 34],
                    "circle-stroke-width": 2,
                    "circle-stroke-color": "#fff",
                    "circle-opacity": 0.9,
                },
            });

            // Cluster count labels
            m.addLayer({
                id: CLUSTER_COUNT_LAYER,
                type: "symbol",
                source: PROPERTIES_SOURCE,
                filter: ["has", "point_count"],
                layout: {
                    "text-field": "{point_count_abbreviated}",
                    "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
                    "text-size": 13,
                },
                paint: {
                    "text-color": "#ffffff",
                },
            });

            // Individual (unclustered) points
            m.addLayer({
                id: UNCLUSTERED_LAYER,
                type: "circle",
                source: PROPERTIES_SOURCE,
                filter: ["!", ["has", "point_count"]],
                paint: {
                    "circle-color": ["case", ["==", ["get", "listingSource"], "zillow"], "#f97316", "#0ea5e9"],
                    "circle-radius": 8,
                    "circle-stroke-width": 2,
                    "circle-stroke-color": "#fff",
                    "circle-opacity": 0.95,
                },
            });

            // Click cluster → zoom in
            m.on("click", CLUSTER_LAYER, (e) => {
                const features = m.queryRenderedFeatures(e.point, { layers: [CLUSTER_LAYER] });
                if (!features.length) return;
                const clusterId = features[0].properties?.cluster_id as number;
                (m.getSource(PROPERTIES_SOURCE) as mapboxgl.GeoJSONSource).getClusterExpansionZoom(clusterId, (err, zoom) => {
                    if (err || zoom == null) return;
                    const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
                    m.easeTo({ center: coords, zoom });
                });
            });

            // Click unclustered point → show popup
            m.on("click", UNCLUSTERED_LAYER, (e) => {
                if (!e.features?.length) return;
                const feature = e.features[0];
                const props = feature.properties!;
                const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number];

                const matched = propertiesRef.current.find((p) => String(p.id) === String(props.id));
                if (matched) {
                    onSelectPropertyRef.current?.(matched);
                    openPopupForProperty(m, matched);
                    return;
                }

                let unitMix: UnitMixRow[] = [];
                try {
                    unitMix = JSON.parse(props.unitMix ?? "[]");
                } catch {}

                openPopupForProperty(m, {
                    id: props.id,
                    name: props.name,
                    address: props.address,
                    price: props.price,
                    units: props.units,
                    capRate: props.capRate,
                    squareFootage: props.squareFootage,
                    thumbnailUrl: props.thumbnailUrl,
                    isReit: props.isReit,
                    unitMix,
                    buildingZpid: props.buildingZpid,
                    coordinates: coords,
                });
            });

            // Pointer cursor changes
            m.on("mouseenter", CLUSTER_LAYER, () => (m.getCanvas().style.cursor = "pointer"));
            m.on("mouseleave", CLUSTER_LAYER, () => (m.getCanvas().style.cursor = ""));
            m.on("mouseenter", UNCLUSTERED_LAYER, () => (m.getCanvas().style.cursor = "pointer"));
            m.on("mouseleave", UNCLUSTERED_LAYER, () => (m.getCanvas().style.cursor = ""));

            // Open default selected property popup on initial load (and after style swaps)
            if (selectedIdRef.current != null) {
                const initialSelected = propertiesRef.current.find((p) => String(p.id) === String(selectedIdRef.current));
                if (initialSelected) {
                    openPopupForProperty(m, initialSelected);
                }
            }
        });

        return () => {
            mapLoadedRef.current = false;
            popup.current?.remove();
            popupRoot.current?.unmount();
            popupRoot.current = null;
            popupContainer.current = null;
            addressMarker.current?.remove();
            addressMarker.current = null;
            m.remove();
            map.current = null;
        };
    }, [mapStyle]); // eslint-disable-line react-hooks/exhaustive-deps

    // Update GeoJSON data when properties change
    useEffect(() => {
        if (!map.current) return;
        const src = map.current.getSource(PROPERTIES_SOURCE) as mapboxgl.GeoJSONSource | undefined;
        if (!src) return;
        src.setData(propertiesToGeoJSON(properties));
        // Close any open popup since it may belong to a stale feature
        popup.current?.remove();
    }, [properties]);

    // Handle external selection (fly to + open popup)
    useEffect(() => {
        const m = map.current;
        if (!m || !mapLoadedRef.current || !selectedId) return;

        const property = properties.find((p) => String(p.id) === String(selectedId));
        if (!property) return;

        if (preserveZoomOnSelectRef.current) {
            openPopupForProperty(m, property);
            return;
        }

        m.flyTo({ center: property.coordinates, zoom: 14, essential: true });
        m.once("moveend", () => {
            if (!map.current) return;
            openPopupForProperty(map.current, property);
        });
    }, [selectedId, properties]);

    return (
        <div className={className} style={{ position: "relative", width: "100%", height: "100%", minHeight: "400px" }}>
            <div ref={mapContainer} style={{ width: "100%", height: "100%" }} />
        </div>
    );
};
