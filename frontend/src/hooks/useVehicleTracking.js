import { useState, useEffect, useRef } from 'react';
import { database } from '../config/firebase';
import { ref, onValue } from 'firebase/database';

// ─── Dummy bus config ──────────────────────────────────────────────────────────
const DUMMY_BUS_DEFS = [
    { busNumber: 'D-101', routeId: 'R-7', speed: 28, passengerCount: 12,  dLat:  0.008, dLng:  0.005 },
    { busNumber: 'D-204', routeId: 'R-2', speed: 18, passengerCount: 31,  dLat: -0.006, dLng:  0.010 },
    { busNumber: 'D-305', routeId: 'R-4', speed: 35, passengerCount: 7,   dLat:  0.012, dLng: -0.007 },
    { busNumber: 'D-412', routeId: 'R-1', speed: 22, passengerCount: 42,  dLat: -0.009, dLng: -0.011 },
    { busNumber: 'D-511', routeId: 'R-9', speed: 30, passengerCount: 19,  dLat:  0.003, dLng:  0.015 },
];

function buildDummyBuses(userLocation) {
    return DUMMY_BUS_DEFS.reduce((acc, def) => {
        const id = `demo-${def.busNumber}`;
        acc[id] = {
            deviceId: id,
            busNumber: def.busNumber,
            routeId: def.routeId,
            driverId: null,
            lat: userLocation.lat + def.dLat,
            lng: userLocation.lng + def.dLng,
            speed: def.speed,
            passengerCount: def.passengerCount,
            lastUpdate: Math.floor(Date.now() / 1000),
            isDemo: true,
            // store the base offsets so the animation tick can shift them slightly
            _baseLat: userLocation.lat + def.dLat,
            _baseLng: userLocation.lng + def.dLng,
        };
        return acc;
    }, {});
}

// ─── Hook ──────────────────────────────────────────────────────────────────────
export const useVehicleTracking = (userLocation = null) => {
    const [vehicles, setVehicles] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Keep the latest real Firebase vehicles in a ref so the demo animation
    // interval can see it without stale closures.
    const realVehiclesRef = useRef({});
    const demoBaseRef = useRef(null);

    // ── Firebase listener ──────────────────────────────────────────────────────
    useEffect(() => {
        const devicesRef = ref(database, 'devices');

        const unsubscribe = onValue(devicesRef, (snapshot) => {
            try {
                const active = {};

                if (snapshot.exists()) {
                    const data = snapshot.val();
                    Object.entries(data).forEach(([deviceId, deviceData]) => {
                        const { config, state } = deviceData;
                        if (
                            config?.logged_in &&
                            config?.route_id &&
                            state?.lat &&
                            state?.lng
                        ) {
                            active[deviceId] = {
                                deviceId,
                                busNumber: config.bus_number,
                                routeId: config.route_id,
                                driverId: config.driver_id,
                                lat: state.lat,
                                lng: state.lng,
                                speed: state.speed || 0,
                                passengerCount: state.passenger_count || 0,
                                lastUpdate: state.timestamp,
                                isDemo: false,
                            };
                        }
                    });
                }

                realVehiclesRef.current = active;
                setLoading(false);
            } catch (err) {
                console.error('Error parsing vehicle tracking data', err);
                setError(err);
                setLoading(false);
            }
        }, (errorObject) => {
            console.error('The vehicle read failed: ' + errorObject.name);
            setError(errorObject);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // ── Demo animation interval ────────────────────────────────────────────────
    // Runs every 2 s; gently drifts dummy buses so the map feels alive.
    // If real vehicles exist, we use those instead and skip demo buses.
    useEffect(() => {
        const interval = setInterval(() => {
            const real = realVehiclesRef.current;
            const hasReal = Object.keys(real).length > 0;

            if (hasReal) {
                // Just surface real vehicles; no demo needed.
                setVehicles({ ...real });
            } else if (userLocation) {
                // Build the base positions lazily (only once per user location).
                if (!demoBaseRef.current) {
                    demoBaseRef.current = buildDummyBuses(userLocation);
                }
                // Drift each bus slightly every tick (~30 m variation).
                const updated = {};
                Object.entries(demoBaseRef.current).forEach(([id, bus]) => {
                    const latNoise = (Math.random() - 0.5) * 0.0003;
                    const lngNoise = (Math.random() - 0.5) * 0.0003;
                    updated[id] = {
                        ...bus,
                        lat: bus.lat + latNoise,
                        lng: bus.lng + lngNoise,
                        lastUpdate: Math.floor(Date.now() / 1000),
                    };
                    // Accumulate the drift back to the base so buses wander rather than teleport.
                    demoBaseRef.current[id].lat += latNoise;
                    demoBaseRef.current[id].lng += lngNoise;
                });
                setVehicles(updated);
            } else {
                // No location yet; show empty.
                setVehicles({});
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [userLocation]);

    return { vehicles, loading, error };
};
