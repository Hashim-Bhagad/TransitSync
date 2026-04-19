import { useState, useEffect } from 'react';
import { database } from '../config/firebase';
import { ref, get } from 'firebase/database';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// Demo routes keyed by the fake routeId used in dummy buses
const DEMO_ROUTE_STOPS = {
    'R-7': [
        { name: 'Central Hub',        lat: 0,      lng: 0 },
        { name: 'Market Gate',        lat: 0.003,  lng: 0.002 },
        { name: 'Tech Park',          lat: 0.006,  lng: 0.004 },
        { name: 'North Terminal',     lat: 0.009,  lng: 0.006 },
    ],
    'R-2': [
        { name: 'East Depot',         lat: 0,      lng: 0 },
        { name: 'Old Town',           lat: -0.002, lng: 0.004 },
        { name: 'Shopping Mall',      lat: -0.004, lng: 0.008 },
        { name: 'West End',           lat: -0.006, lng: 0.012 },
    ],
    'R-4': [
        { name: 'South Gate',         lat: 0,      lng: 0 },
        { name: 'University',         lat: 0.004,  lng: -0.003 },
        { name: 'Hospital Road',      lat: 0.009,  lng: -0.005 },
        { name: 'Hilltop',            lat: 0.014,  lng: -0.008 },
    ],
    'R-1': [
        { name: 'River Bank',         lat: 0,      lng: 0 },
        { name: 'City Square',        lat: -0.003, lng: -0.005 },
        { name: 'Airport',            lat: -0.007, lng: -0.009 },
        { name: 'Terminal B',         lat: -0.010, lng: -0.013 },
    ],
    'R-9': [
        { name: 'Port Avenue',        lat: 0,      lng: 0 },
        { name: 'Bridge Street',      lat: 0.001,  lng: 0.006 },
        { name: 'Lake View',          lat: 0.002,  lng: 0.011 },
        { name: 'Harbour End',        lat: 0.003,  lng: 0.017 },
    ],
};

/**
 * Fetch a real road-snapped route from Mapbox Directions API.
 * coords: [{lng, lat}, ...]
 */
async function fetchMapboxDirections(coords) {
    if (!MAPBOX_TOKEN || coords.length < 2) return null;
    const waypointStr = coords.map(c => `${c.lng},${c.lat}`).join(';');
    const url =
        `https://api.mapbox.com/directions/v5/mapbox/driving/${waypointStr}` +
        `?geometries=geojson&overview=full&access_token=${MAPBOX_TOKEN}`;
    try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const json = await res.json();
        return json.routes?.[0]?.geometry ?? null; // { type: 'LineString', coordinates: [...] }
    } catch {
        return null;
    }
}

/**
 * Straight-line fallback GeoJSON through the stop coordinates.
 */
function makeLineGeojson(stops) {
    return {
        type: 'FeatureCollection',
        features: [
            {
                type: 'Feature',
                geometry: {
                    type: 'LineString',
                    coordinates: stops.map(s => [s.lng, s.lat]),
                },
                properties: {},
            },
        ],
    };
}

function makeStopsGeojson(stops) {
    return {
        type: 'FeatureCollection',
        features: stops.map((s, i) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [s.lng, s.lat] },
            properties: { name: s.name, order: i + 1, isFirst: i === 0, isLast: i === stops.length - 1 },
        })),
    };
}

/**
 * useRouteGeojson(bus)
 * Returns { lineGeojson, stopsGeojson, routeName, loading }
 * lineGeojson is a road-snapped FeatureCollection ready for react-map-gl's <Source>.
 */
export function useRouteGeojson(bus) {
    const [lineGeojson, setLineGeojson]   = useState(null);
    const [stopsGeojson, setStopsGeojson] = useState(null);
    const [routeName, setRouteName]       = useState('');
    const [loading, setLoading]           = useState(false);

    useEffect(() => {
        if (!bus) {
            setLineGeojson(null);
            setStopsGeojson(null);
            setRouteName('');
            return;
        }

        let cancelled = false;
        setLoading(true);

        (async () => {
            try {
                if (bus.isDemo) {
                    // Demo bus: use the predefined offsets around the bus's own position
                    const template = DEMO_ROUTE_STOPS[bus.routeId] ?? DEMO_ROUTE_STOPS['R-7'];
                    // Anchor the relative offsets to the bus's actual lat/lng
                    const busLat = bus._baseLat ?? bus.lat;
                    const busLng = bus._baseLng ?? bus.lng;
                    const stops = template.map(s => ({
                        name: s.name,
                        lat: busLat + s.lat,
                        lng: busLng + s.lng,
                    }));

                    setRouteName(`Demo Route ${bus.routeId}`);
                    setStopsGeojson(makeStopsGeojson(stops));

                    const coords = stops.map(s => ({ lat: s.lat, lng: s.lng }));
                    const directions = await fetchMapboxDirections(coords);

                    if (cancelled) return;
                    if (directions) {
                        setLineGeojson({
                            type: 'FeatureCollection',
                            features: [{ type: 'Feature', geometry: directions, properties: {} }],
                        });
                    } else {
                        setLineGeojson(makeLineGeojson(stops));
                    }
                } else {
                    // Real device: fetch route from Firebase
                    const snap = await get(ref(database, `routes/${bus.routeId}`));
                    if (cancelled) return;

                    if (!snap.exists()) {
                        setLineGeojson(null);
                        setStopsGeojson(null);
                        setRouteName('Unknown Route');
                        return;
                    }

                    const routeData = snap.val();
                    setRouteName(routeData.name || bus.routeId);

                    const rawStops = routeData.stops
                        ? Object.values(routeData.stops).sort((a, b) => a.order - b.order)
                        : [];
                    const stops = rawStops.map(s => ({
                        name: s.name,
                        lat: s.latitude ?? s.lat,
                        lng: s.longitude ?? s.lng,
                    }));

                    setStopsGeojson(makeStopsGeojson(stops));

                    const coords = stops.map(s => ({ lat: s.lat, lng: s.lng }));
                    const directions = await fetchMapboxDirections(coords);

                    if (cancelled) return;
                    if (directions) {
                        setLineGeojson({
                            type: 'FeatureCollection',
                            features: [{ type: 'Feature', geometry: directions, properties: {} }],
                        });
                    } else {
                        setLineGeojson(makeLineGeojson(stops));
                    }
                }
            } catch (err) {
                console.error('useRouteGeojson error', err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [bus?.deviceId, bus?.routeId]);   // re-fetch only when the selected bus changes

    return { lineGeojson, stopsGeojson, routeName, loading };
}
