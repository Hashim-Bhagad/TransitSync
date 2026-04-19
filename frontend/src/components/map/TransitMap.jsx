import React, { useMemo, useRef, useCallback, useEffect } from 'react';
import { Map, Marker, NavigationControl, Source, Layer, Popup } from 'react-map-gl/mapbox';
import { Bus, Zap, Users, Clock, X, Navigation2, MapPin } from 'lucide-react';
import { useRouteGeojson } from '../../hooks/useRouteGeojson';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Haversine distance in km between two {lat,lng} points */
function haversine(a, b) {
    const R = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const s =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((a.lat * Math.PI) / 180) *
        Math.cos((b.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

/** Format seconds → "X min Y sec" */
function fmtSeconds(s) {
    const m = Math.floor(s / 60);
    const sec = Math.round(s % 60);
    if (m === 0) return `${sec}s`;
    return sec > 0 ? `${m} min ${sec}s` : `${m} min`;
}

/** Occupancy label + colour */
function occupancyInfo(count) {
    if (count < 15) return { label: 'Seats Available', color: '#10b981' };
    if (count < 35) return { label: 'Filling Up', color: '#f59e0b' };
    return { label: 'Standing Only', color: '#ef4444' };
}

// ─── Animated Bus Marker ───────────────────────────────────────────────────────

const BusMarker = React.memo(({ bus, isSelected, onClick }) => {
    const isDemo = bus.isDemo;
    const activeColor = isSelected ? '#06b6d4' : (isDemo ? '#f59e0b' : '#2563eb');
    const glowColor = isSelected
        ? 'rgba(6,182,212,0.4)'
        : (isDemo ? 'rgba(245,158,11,0.4)' : 'rgba(37,99,235,0.4)');

    return (
        <Marker
            longitude={bus.lng}
            latitude={bus.lat}
            anchor="bottom"
            onClick={(e) => { e.originalEvent.stopPropagation(); onClick(bus); }}
        >
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    transform: isSelected ? 'scale(1.25) translateY(-5px)' : 'scale(1)',
                    cursor: 'pointer',
                    zIndex: isSelected ? 100 : 1,
                }}
            >
                {/* Demo badge */}
                {isDemo && (
                    <div style={{
                        backgroundColor: '#f59e0b',
                        color: '#000',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        fontSize: '9px',
                        fontWeight: 900,
                        letterSpacing: '0.08em',
                        marginBottom: '2px',
                        opacity: 0.9,
                    }}>DEMO</div>
                )}

                {/* Bus number badge */}
                <div style={{
                    backgroundColor: activeColor,
                    color: 'white',
                    padding: '3px 10px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 800,
                    letterSpacing: '0.05em',
                    marginBottom: '4px',
                    boxShadow: isSelected
                        ? `0 0 0 4px ${glowColor}, 0 8px 16px ${glowColor}`
                        : `0 4px 12px ${glowColor}`,
                    transition: 'all 0.3s ease',
                }}>
                    {bus.busNumber || bus.deviceId.slice(-4)}
                </div>

                {/* Circle icon */}
                <div style={{
                    width: '36px',
                    height: '36px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `3px solid ${activeColor}`,
                    boxShadow: isSelected
                        ? `0 0 0 5px ${glowColor}, 0 4px 16px rgba(0,0,0,0.3)`
                        : '0 2px 8px rgba(0,0,0,0.2)',
                    transition: 'all 0.3s ease',
                }}>
                    <Bus size={18} color={activeColor} />
                </div>
            </div>
        </Marker>
    );
});

// ─── Stop Marker ────────────────────────────────────────────────────────────────

const StopMarker = ({ stop }) => (
    <Marker longitude={stop.geometry.coordinates[0]} latitude={stop.geometry.coordinates[1]} anchor="center">
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
        }}>
            <div style={{
                backgroundColor: 'white',
                color: '#0f172a',
                fontSize: '10px',
                fontWeight: 800,
                padding: '2px 6px',
                borderRadius: '4px',
                marginBottom: '4px',
                border: '1px solid #e2e8f0',
                whiteSpace: 'nowrap',
            }}>
                {stop.properties.name}
            </div>
            <div style={{
                width: '12px',
                height: '12px',
                backgroundColor: '#06b6d4',
                border: '3px solid white',
                borderRadius: '50%',
                boxShadow: '0 0 0 2px rgba(6,182,212,0.3)',
            }} />
        </div>
    </Marker>
);

// ─── Route Info Overlay ────────────────────────────────────────────────────────

const RouteInfoOverlay = ({ bus, routeName, stopsCount, onClose }) => {
    return (
        <div style={{
            position: 'absolute',
            top: '80px',
            right: '20px',
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(12px)',
            borderRadius: '20px',
            padding: '16px 20px',
            color: 'white',
            width: '280px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
            border: '1px solid rgba(255,255,255,0.1)',
            zIndex: 50,
            animation: 'slideIn 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)',
        }}>
            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(30px); }
                    to { opacity: 1; transform: translateX(0); }
                }
            `}</style>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ backgroundColor: '#06b6d4', padding: '6px', borderRadius: '10px' }}>
                        <Navigation2 size={16} color="white" />
                    </div>
                    <div>
                        <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tracking Route</div>
                        <div style={{ fontSize: '15px', fontWeight: 800, color: 'white' }}>{routeName}</div>
                    </div>
                </div>
                <button 
                    onClick={onClose}
                    style={{ background: 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer', color: '#64748b', borderRadius: '50%', padding: '4px' }}
                >
                    <X size={18} />
                </button>
            </div>

            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '2px' }}>BUS NO.</div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{bus.busNumber || bus.deviceId.slice(-4)}</div>
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '2px' }}>STOPS</div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{stopsCount} Points</div>
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '2px' }}>SPEED</div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{Math.round(bus.speed)} km/h</div>
                </div>
            </div>
        </div>
    );
};

// ─── Main component ────────────────────────────────────────────────────────────

const TransitMap = ({ vehicles, userLocation, selectedBusId, onSelect }) => {
    const mapRef = useRef(null);
    const centeredOnUser = useRef(false);

    const vehicleArray = useMemo(() => Object.values(vehicles || {}), [vehicles]);

    const selectedBus = useMemo(() => {
        if (!selectedBusId) return null;
        return vehicleArray.find(v => v.deviceId === selectedBusId) || null;
    }, [selectedBusId, vehicleArray]);

    const { lineGeojson, stopsGeojson, routeName, loading: routeLoading } = useRouteGeojson(selectedBus);

    useEffect(() => {
        if (userLocation && mapRef.current && !centeredOnUser.current) {
            centeredOnUser.current = true;
            mapRef.current.flyTo({
                center: [userLocation.lng, userLocation.lat],
                zoom: 14,
                duration: 1500,
            });
        }
    }, [userLocation]);

    // Handle external selectedBusId changes (e.g. from RouteSearch)
    useEffect(() => {
        if (selectedBus && mapRef.current) {
            mapRef.current.flyTo({
                center: [selectedBus.lng, selectedBus.lat],
                zoom: 15,
                duration: 1000,
            });
        }
    }, [selectedBusId, !!selectedBus]);

    const initialViewState = {
        longitude: userLocation?.lng || 77.209,
        latitude: userLocation?.lat || 28.6139,
        zoom: 13,
    };

    // Layer styles
    const routeLineLayer = {
        id: 'route-line',
        type: 'line',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
            'line-color': '#06b6d4',
            'line-width': 6,
            'line-opacity': 0.8,
        },
    };

    const routeGlowLayer = {
        id: 'route-glow',
        type: 'line',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
            'line-color': '#06b6d4',
            'line-width': 12,
            'line-opacity': 0.15,
            'line-blur': 8,
        },
    };

    const handleBusClick = useCallback((bus) => {
        onSelect?.(bus.deviceId);
        mapRef.current?.flyTo({
            center: [bus.lng, bus.lat],
            zoom: 15,
            duration: 1000,
        });
    }, [onSelect]);

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            {MAPBOX_TOKEN ? (
                <Map
                    ref={mapRef}
                    initialViewState={initialViewState}
                    mapStyle="mapbox://styles/mapbox/dark-v11"
                    mapboxAccessToken={MAPBOX_TOKEN}
                    onClick={() => onSelect?.(null)}
                >
                    <NavigationControl position="bottom-right" style={{ marginBottom: '320px', marginRight: '16px' }} />

                    {/* 1. Show Route Highlights */}
                    {lineGeojson && (
                        <Source id="route-source" type="geojson" data={lineGeojson}>
                            <Layer {...routeGlowLayer} />
                            <Layer {...routeLineLayer} />
                        </Source>
                    )}

                    {/* 2. Show Stops */}
                    {stopsGeojson?.features.map((stop, idx) => (
                        <StopMarker key={idx} stop={stop} />
                    ))}

                    {/* 3. Show User */}
                    {userLocation && (
                        <Marker longitude={userLocation.lng} latitude={userLocation.lat} anchor="center">
                            <div style={{ position: 'relative', width: '24px', height: '24px' }}>
                                <div style={{
                                    position: 'absolute', inset: -8,
                                    backgroundColor: 'rgba(59,130,246,0.2)',
                                    borderRadius: '50%',
                                    animation: 'userPulse 2.5s infinite',
                                }} />
                                <div style={{
                                    width: '100%', height: '100%',
                                    backgroundColor: '#3b82f6',
                                    border: '3px solid white',
                                    borderRadius: '50%',
                                    boxShadow: '0 4px 12px rgba(59,130,246,0.6)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <MapPin size={12} color="white" />
                                </div>
                            </div>
                        </Marker>
                    )}

                    {/* 4. Show Buses */}
                    {vehicleArray.map((bus) => (
                        <BusMarker
                            key={bus.deviceId}
                            bus={bus}
                            isSelected={selectedBus?.deviceId === bus.deviceId}
                            onClick={handleBusClick}
                        />
                    ))}

                    {/* Animation Keyframes */}
                    <style>{`
                        @keyframes userPulse {
                            0% { transform: scale(0.8); opacity: 0.8; }
                            50% { transform: scale(1.5); opacity: 0.3; }
                            100% { transform: scale(0.8); opacity: 0.8; }
                        }
                    `}</style>
                </Map>
            ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', backgroundColor: '#0f172a', color: 'white' }}>
                    Mapbox Token Missing
                </div>
            )}

            {/* Float-over Route Information */}
            {selectedBus && !routeLoading && (
                <RouteInfoOverlay 
                    bus={selectedBus} 
                    routeName={routeName} 
                    stopsCount={stopsGeojson?.features.length || 0}
                    onClose={() => onSelect?.(null)}
                />
            )}
        </div>
    );
};

export default TransitMap;
