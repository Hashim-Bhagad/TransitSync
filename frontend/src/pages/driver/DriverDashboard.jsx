import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, Play, Square, MapPin, Hash, Route, Bus, Settings, Users, Settings2, Gauge, AlertTriangle, Calendar, LayoutDashboard } from 'lucide-react';
import { database } from '../../config/firebase';
import { ref, set, onValue, push } from 'firebase/database';
import { Map, Marker, NavigationControl, GeolocateControl } from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const DriverDashboard = () => {
    const { user, logout } = useAuth();
    const [driverInfo, setDriverInfo] = useState(null);
    const [busNum, setBusNum] = useState(localStorage.getItem('last_bus_num') || '14A');
    const [routes, setRoutes] = useState([]);
    const [selectedRouteId, setSelectedRouteId] = useState('');
    const [activeRoute, setActiveRoute] = useState(null);
    const [startLocation, setStartLocation] = useState({ name: '', lat: 28.6139, lng: 77.209 });
    const [endLocation, setEndLocation] = useState({ name: '', lat: 28.6139, lng: 77.209 });
    const [isTripActive, setIsTripActive] = useState(false);
    const [tripStartTime, setTripStartTime] = useState(null);
    const [userPosition, setUserPosition] = useState({ lat: 28.6139, lng: 77.209 }); // Default Delhi
    
    // Map Picker State
    const [showMapPicker, setShowMapPicker] = useState(false);
    const [pickingFor, setPickingFor] = useState(null); // 'start' or 'end'
    const [tempPoint, setTempPoint] = useState(null);

    // In a real app this device_id would map to a specific ESP32
    const deviceId = "esp32_bus_01"; 

    // Fetch Routes & Driver Info & Current Position
    React.useEffect(() => {
        const routesRef = ref(database, 'routes');
        onValue(routesRef, (snapshot) => {
            const data = snapshot.val();
            if (data) setRoutes(Object.values(data));
        });

        if (user?.uid) {
            const driverRef = ref(database, `drivers/${user.uid}`);
            onValue(driverRef, (snapshot) => {
                setDriverInfo(snapshot.val());
            });
        }

        // Get Current Browser Location for Map Centering
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition((pos) => {
                const livePos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setUserPosition(livePos);
                // Also default the picker starting points if they haven't been touched
                setStartLocation(prev => prev.name === '' ? { name: 'Current Location', ...livePos } : prev);
                setEndLocation(prev => prev.name === '' ? { name: '', ...livePos } : prev);
            });
        }
    }, [user]);

    // Handle Route Selection
    const handleRouteSelect = (routeId) => {
        setSelectedRouteId(routeId);
        const route = routes.find(r => r.route_id === routeId);
        if (route && route.stops) {
            const stops = Object.values(route.stops).sort((a, b) => a.order - b.order);
            if (stops.length >= 2) {
                const start = stops[0];
                const end = stops[stops.length - 1];
                setStartLocation({ name: start.name, lat: start.latitude, lng: start.longitude });
                setEndLocation({ name: end.name, lat: end.latitude, lng: end.longitude });
                setActiveRoute(route);
            }
        }
    };

    // Reverse Geocode Helper
    const reverseGeocode = async (lng, lat) => {
        try {
            const resp = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}`);
            const data = await resp.json();
            return data.features[0]?.place_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        } catch (e) {
            return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        }
    };

    const handleConfirmPick = async () => {
        if (!tempPoint) return;
        const name = await reverseGeocode(tempPoint.lng, tempPoint.lat);
        const locData = { name, ...tempPoint };
        
        if (pickingFor === 'start') setStartLocation(locData);
        else setEndLocation(locData);
        
        setShowMapPicker(false);
        setPickingFor(null);
        setSelectedRouteId('custom'); // Flag as custom if manually picking
    };

    const toggleTrip = async () => {
        try {
            const configRef = ref(database, `devices/${deviceId}/config`);
            if (!isTripActive) {
                const now = new Date().toISOString();
                setTripStartTime(now);
                localStorage.setItem('last_bus_num', busNum);
                await set(configRef, {
                    bus_number: busNum,
                    route_id: selectedRouteId,
                    start_name: startLocation.name,
                    start_lat: startLocation.lat,
                    start_lng: startLocation.lng,
                    destination: endLocation.name,
                    dest_lat: endLocation.lat,
                    dest_lng: endLocation.lng,
                    logged_in: true,
                    driver_id: user?.uid,
                    status: 'active',
                    activated_at: now
                });
                setIsTripActive(true);
            } else {
                // Save to trip history before ending
                const historyRef = ref(database, 'trip_history');
                await push(historyRef, {
                    device_id: deviceId,
                    bus_number: busNum,
                    route_id: selectedRouteId,
                    driver_id: user?.uid,
                    start_time: tripStartTime,
                    end_time: new Date().toISOString(),
                    start_location: startLocation,
                    end_location: endLocation,
                    status: 'completed'
                });

                await set(configRef, {
                    bus_number: busNum,
                    logged_in: false,
                    driver_id: "",
                    status: 'inactive'
                });
                setIsTripActive(false);
            }
        } catch (error) {
            console.error("Failed to update trip config", error);
            alert("Error communicating with servers.");
        }
    };

    return (
        <div style={{ backgroundColor: 'var(--color-surface)', minHeight: '100vh', color: 'var(--color-on-surface)', paddingBottom: '110px' }}>
            {/* TopAppBar */}
            <header style={{ 
                backgroundColor: 'var(--color-surface-bright)', 
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                padding: '16px 24px', position: 'fixed', top: 0, width: '100%', zIndex: 50,
                borderBottom: '1px solid var(--color-surface-container-highest)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Bus size={24} color="var(--color-primary)" />
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--color-primary)', margin: 0, letterSpacing: '-0.02em' }}>Driver Portal</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ textAlign: 'right', display: 'none' /* visible on md+ normally */ }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: 700, margin: 0 }}>{driverInfo?.name || user?.displayName || 'Marcus Thorne'}</p>
                        <p style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)', margin: 0 }}>ID: {driverInfo?.driver_id || '99284-TX'}</p>
                    </div>
                    <div style={{ 
                        width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', 
                        backgroundColor: 'var(--color-surface-container-high)', border: '2px solid rgba(37, 99, 235, 0.2)' 
                    }}>
                        <img 
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6GbIveKbJsRXfmi6TftmepHnEq9wNTL7FZMgUN3S5DEri1OqCNNmEhW7WVs4IXhDWsj4kHkVxe5BWyZfygycJbea4vuP_afCXSeAJzxIgO0PwRx590CbnKkldcSlOQ-48JzAh0YIavlBFlLxqClGtTlwsP8kq0rN_lPnAG7nS31lBT89vXxb47JR7GnQ1QtdrZjB2azl5f0DHFmogPzYTEAvhA4JaQtkJbGMBRHgfEoh1TMGLAAD_3uyfpJSafTBxXM3cKASns-WL" 
                            alt="Driver Profile" 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onClick={logout}
                            title="Click to logout"
                        />
                    </div>
                </div>
            </header>

            <main style={{ paddingTop: '96px', paddingLeft: '24px', paddingRight: '24px', maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Welcome Section */}
                <section style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>Active Shift</p>
                    <h2 style={{ fontSize: '2.25rem', fontWeight: 900, letterSpacing: '-0.02em', margin: 0, color: 'var(--color-on-surface)' }}>
                        Good Morning, <br/>{driverInfo?.name ? driverInfo.name.split(' ')[0] : 'Marcus'}
                    </h2>
                </section>

                {/* Trip Configuration Card */}
                <div style={{ 
                    backgroundColor: 'var(--color-surface-container-lowest)', borderRadius: '1.5rem', 
                    padding: '24px', boxShadow: '0 -12px 32px rgba(25,27,35,0.06)', 
                    border: '1px solid rgba(195, 198, 215, 0.1)' 
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                        <Settings2 size={24} color="var(--color-primary)" />
                        <h3 style={{ fontWeight: 700, fontSize: '1.125rem', margin: 0 }}>Trip Configuration</h3>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)', marginLeft: '4px' }}>Route Selection</label>
                            <div style={{ position: 'relative' }}>
                                <Route size={20} color="var(--color-primary)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                <select 
                                    className="input-field"
                                    value={selectedRouteId} 
                                    onChange={e => handleRouteSelect(e.target.value)} 
                                    disabled={isTripActive}
                                    style={{ 
                                        width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'var(--color-surface-container-high)', 
                                        border: 'none', borderRadius: '0.75rem', color: 'var(--color-on-surface)', fontWeight: 600, fontSize: '1rem', 
                                        appearance: 'none', cursor: 'pointer', boxSizing: 'border-box'
                                    }}
                                >
                                    <option value="" disabled>Select a route...</option>
                                    {routes.map(r => (
                                        <option key={r.route_id} value={r.route_id}>{r.name}</option>
                                    ))}
                                    <option value="custom">Custom Point-to-Point</option>
                                </select>
                            </div>
                            {activeRoute && (
                                <div style={{ marginTop: '8px', padding: '12px', backgroundColor: 'var(--color-surface-container)', borderRadius: '0.75rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <p style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-primary)', margin: 0 }}>Stops on this route:</p>
                                    <div style={{ display: 'flex', overflowX: 'auto', gap: '12px', paddingBottom: '4px' }}>
                                        {Object.values(activeRoute.stops).sort((a,b) => a.order - b.order).map((stop, idx) => (
                                            <div key={stop.stop_id} style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />
                                                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>{stop.name}</span>
                                                {idx < Object.values(activeRoute.stops).length - 1 && <div style={{ width: '12px', height: '1px', backgroundColor: 'var(--color-outline-variant)' }} />}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)', marginLeft: '4px' }}>Bus Number</label>
                            <div style={{ position: 'relative' }}>
                                <Hash size={20} color="var(--color-outline)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                <input 
                                    type="text" 
                                    className="input-field"
                                    value={busNum} 
                                    onChange={e => setBusNum(e.target.value)} 
                                    placeholder="e.g. MH-12-BQ-4052"
                                    style={{ 
                                        width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'var(--color-surface-container-high)', 
                                        border: 'none', borderRadius: '0.75rem', color: 'var(--color-on-surface)', fontWeight: 600, fontSize: '1rem', boxSizing: 'border-box' 
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)', marginLeft: '4px' }}>Start Location</label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <div style={{ position: 'relative', flex: 1 }}>
                                    <MapPin size={20} color="var(--color-primary)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input 
                                        type="text" 
                                        value={startLocation.name} 
                                        readOnly 
                                        placeholder="Pick on map..."
                                        style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'var(--color-surface-container-high)', border: 'none', borderRadius: '0.75rem', color: 'var(--color-on-surface)', fontWeight: 600, fontSize: '0.85rem', boxSizing: 'border-box' }}
                                    />
                                </div>
                                <button 
                                    onClick={() => { setPickingFor('start'); setShowMapPicker(true); }}
                                    disabled={isTripActive}
                                    style={{ width: '56px', backgroundColor: 'var(--color-primary-container)', border: 'none', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--color-primary)' }}
                                >
                                    <Map size={24} />
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)', marginLeft: '4px' }}>Destination</label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <div style={{ position: 'relative', flex: 1 }}>
                                    <Route size={20} color="var(--color-secondary)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input 
                                        type="text" 
                                        value={endLocation.name} 
                                        readOnly 
                                        placeholder="Pick on map..."
                                        style={{ width: '100%', padding: '16px 16px 16px 48px', backgroundColor: 'var(--color-surface-container-high)', border: 'none', borderRadius: '0.75rem', color: 'var(--color-on-surface)', fontWeight: 600, fontSize: '0.85rem', boxSizing: 'border-box' }}
                                    />
                                </div>
                                <button 
                                    onClick={() => { setPickingFor('end'); setShowMapPicker(true); }}
                                    disabled={isTripActive}
                                    style={{ width: '56px', backgroundColor: 'var(--color-secondary-container)', border: 'none', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--color-secondary)' }}
                                >
                                    <Map size={24} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trip Control: Prominent Action */}
                <button 
                    onClick={toggleTrip}
                    style={{ 
                        width: '100%', backgroundColor: isTripActive ? 'var(--color-error)' : 'var(--color-primary-container)', 
                        color: isTripActive ? 'var(--color-on-error)' : 'var(--color-on-primary-container)', padding: '24px', 
                        borderRadius: '1.5rem', fontWeight: 900, fontSize: '1.25rem', boxShadow: isTripActive ? '0 10px 20px rgba(186, 26, 26, 0.2)' : '0 10px 20px rgba(37, 99, 235, 0.2)', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', cursor: 'pointer', border: 'none',
                        transition: 'transform 0.1s' 
                    }}
                >
                    {isTripActive ? <><Square size={28} fill="currentColor" /> END TRIP</> : <><Play size={28} fill="currentColor" /> START TRIP</>}
                </button>

                {/* Live Status Panel (Bento-style Grid) */}
                {isTripActive && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
                        
                        {/* Status Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {/* Speed Card */}
                            <div style={{ 
                                backgroundColor: 'var(--color-surface-container-lowest)', padding: '24px', borderRadius: '1.5rem', 
                                boxShadow: '0 8px 24px rgba(25,27,35,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' 
                            }}>
                                <Gauge size={28} color="var(--color-primary)" style={{ marginBottom: '8px' }} />
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.05em', color: 'var(--color-on-surface)', lineHeight: 1 }}>42</span>
                                    <span style={{ fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)' }}>KM/H</span>
                                </div>
                                <p style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--color-outline)', margin: '4px 0 0 0' }}>Current Speed</p>
                            </div>

                            {/* Passenger Card */}
                            <div style={{ 
                                backgroundColor: 'var(--color-surface-container-lowest)', padding: '24px', borderRadius: '1.5rem', 
                                boxShadow: '0 8px 24px rgba(25,27,35,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' 
                            }}>
                                <Users size={28} color="var(--color-primary)" style={{ marginBottom: '8px' }} />
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                    <span style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.05em', color: 'var(--color-on-surface)', lineHeight: 1 }}>28</span>
                                    <span style={{ fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-outline)' }}>LIVE</span>
                                </div>
                                <p style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--color-outline)', margin: '4px 0 0 0' }}>Passengers</p>
                            </div>
                        </div>

                        {/* Interactive Stop Checklist */}
                        {activeRoute && (
                            <div style={{ backgroundColor: 'var(--color-surface-container-lowest)', padding: '24px', borderRadius: '1.5rem', boxShadow: '0 8px 24px rgba(25,27,35,0.04)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                                    <MapPin size={24} color="var(--color-secondary)" />
                                    <h3 style={{ fontWeight: 800, fontSize: '1.125rem', margin: 0 }}>Route Progress</h3>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {Object.values(activeRoute.stops).sort((a,b) => a.order - b.order).map((stop, index) => (
                                        <div key={stop.stop_id} style={{ 
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                                            padding: '16px', backgroundColor: 'var(--color-surface-container-high)', 
                                            borderRadius: '1rem', borderLeft: `4px solid ${index === 0 ? 'var(--color-primary)' : 'var(--color-outline-variant)'}`
                                        }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                <span style={{ fontSize: '0.875rem', fontWeight: 800 }}>{stop.name}</span>
                                                <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--color-outline)', textTransform: 'uppercase' }}>Stop {stop.order}</span>
                                            </div>
                                            <select 
                                                onChange={(e) => {
                                                    const status = e.target.value;
                                                    set(ref(database, `real_time_eta/${deviceId}/${stop.stop_id}`), {
                                                        stop_id: stop.stop_id,
                                                        stop_name: stop.name,
                                                        status: status,
                                                        last_updated: new Date().toISOString()
                                                    });
                                                }}
                                                style={{ 
                                                    backgroundColor: 'var(--color-surface-bright)', border: '1px solid var(--color-outline-variant)', 
                                                    borderRadius: '0.5rem', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' 
                                                }}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="approaching">Approaching</option>
                                                <option value="departed">Departed</option>
                                                <option value="skipped">Skipped</option>
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>

            {/* BottomNavBar */}
            <nav style={{
                position: 'fixed', bottom: 0, left: 0, width: '100%', zIndex: 60,
                display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                padding: '12px 16px 24px',
                backgroundColor: 'var(--color-surface-bright)',
                borderTop: '1px solid var(--color-surface-container-highest)',
                boxShadow: '0 -4px 12px rgba(0,0,0,0.03)'
            }}>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}>
                    <LayoutDashboard size={24} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>Shift</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--color-outline)', cursor: 'pointer' }}>
                    <Calendar size={24} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>Roster</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--color-outline)', cursor: 'pointer' }}>
                    <AlertTriangle size={24} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>Alerts</span>
                </button>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--color-outline)', cursor: 'pointer' }}>
                    <Settings size={24} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>More</span>
                </button>
            </nav>

            {/* Map Picker Modal */}
            {showMapPicker && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'var(--color-surface)', display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.2s ease' }}>
                    <div style={{ padding: '20px 24px', display: 'flex', gap: '16px', alignItems: 'center', backgroundColor: 'var(--color-surface-bright)', borderBottom: '1px solid var(--color-outline-variant)' }}>
                        <button onClick={() => setShowMapPicker(false)} style={{ background: 'none', border: 'none', color: 'var(--color-on-surface)', cursor: 'pointer', padding: '8px', marginLeft: '-8px' }}>
                            <ArrowBack size={24} />
                        </button>
                        <h3 style={{ margin: 0, fontWeight: 800, letterSpacing: '-0.02em' }}>Select {pickingFor === 'start' ? 'Start' : 'Destination'}</h3>
                    </div>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Map
                            initialViewState={{ longitude: userPosition.lng, latitude: userPosition.lat, zoom: 14 }}
                            mapStyle="mapbox://styles/mapbox/streets-v11"
                            mapboxAccessToken={MAPBOX_TOKEN}
                            onClick={(e) => setTempPoint(e.lngLat)}
                        >
                            <NavigationControl position="bottom-right" />
                            <GeolocateControl position="top-right" trackUserLocation={true} showUserHeading={true} />
                            {tempPoint && <Marker longitude={tempPoint.lng} latitude={tempPoint.lat} color="var(--color-primary)" />}
                        </Map>
                        <div style={{ position: 'absolute', bottom: '32px', left: '24px', right: '24px' }}>
                            <button 
                                onClick={handleConfirmPick}
                                disabled={!tempPoint}
                                style={{ 
                                    width: '100%', padding: '20px', borderRadius: '1rem', border: 'none', 
                                    backgroundColor: tempPoint ? 'var(--color-primary)' : 'var(--color-outline-variant)', 
                                    color: 'white', fontWeight: 900, fontSize: '1.125rem', 
                                    boxShadow: tempPoint ? '0 12px 24px rgba(0, 74, 198, 0.3)' : 'none',
                                    cursor: tempPoint ? 'pointer' : 'not-allowed'
                                }}
                            >
                                CONFIRM LOCATION
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Simple icon replacement for missing ArrowBack
const ArrowBack = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
);

export default DriverDashboard;
