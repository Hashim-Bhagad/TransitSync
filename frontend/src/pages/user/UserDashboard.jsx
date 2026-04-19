import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Navigation, Users, Zap, Clock, RefreshCw, Menu, Bell, Settings, Filter, ChevronLeft, ChevronRight, X } from 'lucide-react';
import TransitMap from '../../components/map/TransitMap';
import { useVehicleTracking } from '../../hooks/useVehicleTracking';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useAuth } from '../../contexts/AuthContext';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// ─── helpers ──────────────────────────────────────────────────────────────────

function haversineKm(a, b) {
    if (!a || !b) return 0;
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

function etaMinutes(distKm, speedKmh) {
    const effectiveSpeed = speedKmh > 5 ? speedKmh : 25;
    return Math.round((distKm / effectiveSpeed) * 60);
}

function occupancyInfo(count) {
    if (count < 15) return { label: 'Plenty of Space', color: 'var(--color-green-700)', bg: 'var(--color-green-50)', dot: 'var(--color-green-500)' };
    if (count < 35) return { label: 'Moderately Full', color: 'var(--color-orange-700)', bg: 'var(--color-orange-50)', dot: 'var(--color-orange-500)' };
    return { label: 'Standing Only', color: 'var(--color-error)', bg: 'var(--color-error-container)', dot: 'var(--color-error)' };
}

// ─── Sub-components ────────────────────────────────────────────────────────────

const BusCard = ({ bus, distKm, eta, isSelected }) => {
    const occ = occupancyInfo(bus.passengerCount);

    return (
        <div className={`bus-card ${isSelected ? 'selected' : ''}`} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px',
            backgroundColor: isSelected ? 'var(--color-surface-container-highest)' : 'var(--color-surface-container-lowest)', 
            borderRadius: '1.25rem', marginBottom: '12px',
            border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
            boxShadow: isSelected ? '0 8px 16px rgba(0, 74, 198, 0.1)' : 'none',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            cursor: 'pointer'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                    backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-primary-fixed)',
                    color: isSelected ? 'var(--color-on-primary)' : 'var(--color-on-primary-fixed)',
                    width: '48px', height: '48px',
                    borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: '1.125rem'
                }}>
                    {bus.busNumber || bus.deviceId.slice(-3)}
                </div>
                <div>
                    <h3 style={{ color: 'var(--color-on-surface)', fontWeight: 700, fontSize: '1rem', margin: 0 }}>
                        Route {bus.routeId || '—'}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                        <span style={{
                            display: 'flex', alignItems: 'center', gap: '4px',
                            backgroundColor: occ.bg, color: occ.color,
                            fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                            padding: '2px 8px', borderRadius: '4px'
                        }}>
                            <span style={{ width: '5px', height: '5px', backgroundColor: occ.dot, borderRadius: '50%' }}></span>
                            {occ.label}
                        </span>
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-on-surface)', lineHeight: 1 }}>
                    {eta < 1 ? '<1' : eta}
                </div>
                <div style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--color-outline)', textTransform: 'uppercase' }}>
                    min
                </div>
            </div>
        </div>
    );
};

// ─── Main ──────────────────────────────────────────────────────────────────────

import { ref, onValue } from 'firebase/database';
import { database } from '../../config/firebase';

const UserDashboard = () => {
    const navigate = useNavigate();
    const { location: userLocation } = useGeolocation();
    const { vehicles, loading } = useVehicleTracking(userLocation);
    
    // -- State --
    const [selectedBusId, setSelectedBusId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('map'); // 'map', 'schedules', 'alerts', 'profile'
    const [sidebarOpen, setSidebarOpen] = useState(false);
    
    const [alerts, setAlerts] = useState([]);
    const [allRoutes, setAllRoutes] = useState([]);

    // -- Data Fetching (Alerts & Routes) --
    useEffect(() => {
        const alertsRef = ref(database, 'alerts');
        const unsubAlerts = onValue(alertsRef, (snap) => {
            const data = snap.val();
            if (data) setAlerts(Object.values(data));
        });

        const routesRef = ref(database, 'routes');
        const unsubRoutes = onValue(routesRef, (snap) => {
            const data = snap.val();
            if (data) setAllRoutes(Object.values(data));
        });

        return () => { unsubAlerts(); unsubRoutes(); };
    }, []);

    const nearbyBuses = useMemo(() => {
        const arr = Object.values(vehicles || {});
        if (!userLocation) return arr;

        return arr
            .map((bus) => ({
                ...bus,
                distKm: haversineKm(userLocation, bus),
                eta: etaMinutes(haversineKm(userLocation, bus), bus.speed),
            }))
            .sort((a, b) => a.distKm - b.distKm)
            .filter(bus => {
                const rid = (bus.routeId || '').toLowerCase();
                const bnum = (bus.busNumber || '').toLowerCase();
                const q = searchQuery.toLowerCase();
                return rid.includes(q) || bnum.includes(q);
            })
            .slice(0, 10);
    }, [vehicles, userLocation, searchQuery]);

    const filteredRoutes = useMemo(() => {
        return allRoutes.filter(r => 
            r.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.route_id?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [allRoutes, searchQuery]);

    return (
        <div style={{ 
            display: 'flex', height: '100vh', width: '100%', 
            overflow: 'hidden', backgroundColor: 'var(--color-background)',
            fontFamily: 'var(--font-body)'
        }}>
            <style>{`
                .desktop-sidebar {
                    width: 400px;
                    background: var(--color-surface);
                    border-right: 1px solid var(--color-outline-variant);
                    display: flex;
                    flex-direction: column;
                    z-index: 100;
                    height: 100%;
                }
                .main-content {
                    flex: 1;
                    position: relative;
                    height: 100%;
                }
                .search-input {
                    background: var(--color-surface-container-high);
                    border: none;
                    border-radius: 12px;
                    padding: 12px 16px 12px 44px;
                    width: 100%;
                    color: var(--color-on-surface);
                    font-size: 0.9rem;
                    outline: none;
                    transition: all 0.2s;
                    border: 1px solid transparent;
                }
                .search-input:focus {
                    background: var(--color-surface-container-lowest);
                    border-color: var(--color-primary);
                    box-shadow: 0 0 0 4px var(--color-primary-fixed);
                }
                .mobile-drawer {
                    position: fixed; top: 0; left: 0; bottom: 0; width: 85%; max-width: 320px;
                    background: var(--color-surface); z-index: 200;
                    transform: translateX(-100%); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    display: flex; flex-direction: column; box-shadow: 20px 0 60px rgba(0,0,0,0.15);
                }
                .mobile-drawer.open { transform: translateX(0); }
                .drawer-backdrop {
                    position: fixed; inset: 0; background: rgba(0,0,0,0.4); 
                    z-index: 190; backdrop-filter: blur(4px); opacity: 0; pointer-events: none;
                    transition: opacity 0.3s;
                }
                .drawer-backdrop.open { opacity: 1; pointer-events: auto; }
                .mobile-overlay { display: none; }

                @media (max-width: 900px) {
                    .desktop-sidebar { display: none; }
                    .mobile-overlay { display: block; }
                    .desktop-layout { display: block; width: 100%; }
                }

                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>

            {/* ── Mobile Drawer ───────────────────────────────────── */}
            <div 
                className={`drawer-backdrop ${sidebarOpen ? 'open' : ''}`} 
                onClick={() => setSidebarOpen(false)} 
            />
            <div className={`mobile-drawer ${sidebarOpen ? 'open' : ''}`}>
                <div style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--color-outline-variant)' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '28px', height: '28px', background: 'var(--color-primary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <Zap size={16} fill="currentColor" />
                        </div>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--color-primary)', margin: 0 }}>TransitSync</h2>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-outline)' }}><X size={20} /></button>
                </div>
                <div style={{ flex: 1, padding: '16px' }}>
                     <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {[
                            { id: 'map', icon: Navigation, label: 'Live Map' },
                            { id: 'schedules', icon: Clock, label: 'Schedules' },
                            { id: 'alerts', icon: Bell, label: 'Alerts' },
                            { id: 'profile', icon: Users, label: 'Profile' },
                        ].map((item) => (
                            <button key={item.id} onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }} style={{
                                display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
                                borderRadius: '12px', border: 'none', cursor: 'pointer',
                                background: activeTab === item.id ? 'var(--color-primary-fixed)' : 'transparent',
                                color: activeTab === item.id ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
                                fontWeight: activeTab === item.id ? 700 : 500,
                                textAlign: 'left', fontSize: '1rem'
                            }}>
                                <item.icon size={22} fill={activeTab === item.id ? 'currentColor' : 'none'} />
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>
                <div style={{ padding: '20px', borderTop: '1px solid var(--color-outline-variant)' }}>
                     <button onClick={() => navigate('/user-login')} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: 'none', background: 'var(--color-error-container)', color: 'var(--color-error)', fontWeight: 700 }}>
                        Log Out
                     </button>
                </div>
            </div>

            {/* ── Desktop Sidebar ───────────────────────────────────── */}
            <aside className="desktop-sidebar">
                <div style={{ padding: '24px', borderBottom: '1px solid var(--color-outline-variant)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', background: 'var(--color-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                <Zap size={18} fill="currentColor" />
                            </div>
                            <h1 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--color-primary)', margin: 0, letterSpacing: '-0.03em' }}>TransitSync</h1>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => navigate('/user-login')} title="Logout" style={{ background: 'none', border: 'none', color: 'var(--color-outline)', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    <div style={{ position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-outline)' }} size={18} />
                        <input 
                            type="text" 
                            className="search-input" 
                            placeholder="Find a route or stop..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                    {activeTab === 'map' && (
                        <>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <h2 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-outline)', margin: 0 }}>Nearby Live Buses</h2>
                                <button style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>Filter</button>
                            </div>

                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-outline)' }}>
                                    <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', marginBottom: '12px' }} />
                                    <p style={{ fontSize: '0.9rem' }}>Locating vehicles...</p>
                                </div>
                            ) : nearbyBuses.length > 0 ? (
                                nearbyBuses.map(bus => (
                                    <div key={bus.deviceId} onClick={() => setSelectedBusId(bus.deviceId)}>
                                        <BusCard 
                                            bus={bus} 
                                            distKm={bus.distKm ?? 0} 
                                            eta={bus.eta ?? 0} 
                                            isSelected={selectedBusId === bus.deviceId}
                                        />
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-outline)' }}>
                                    <Clock size={24} style={{ marginBottom: '12px', opacity: 0.5 }} />
                                    <p style={{ fontSize: '0.9rem' }}>No buses active in this area.</p>
                                </div>
                            )}
                        </>
                    )}

                    {activeTab === 'schedules' && (
                        <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
                            <h2 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-outline)', marginBottom: '16px' }}>Route Schedules</h2>
                            {filteredRoutes.map(route => (
                                <div key={route.route_id} style={{ 
                                    padding: '16px', backgroundColor: 'var(--color-surface-container-low)', 
                                    borderRadius: '16px', marginBottom: '12px', border: '1px solid var(--color-outline-variant)'
                                }}>
                                    <div style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>
                                        #{route.route_id}
                                    </div>
                                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{route.name}</h3>
                                    <div style={{ marginTop: '8px', display: 'flex', gap: '8px', color: 'var(--color-outline)', fontSize: '0.75rem', fontWeight: 600 }}>
                                        <span>{Object.keys(route.stops || {}).length} Stops</span>
                                        <span>•</span>
                                        <span>Frequency: 15min</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'alerts' && (
                        <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
                            <h2 style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-outline)', marginBottom: '16px' }}>System Alerts</h2>
                            {alerts.length > 0 ? (
                                alerts.map((alert, idx) => (
                                    <div key={idx} style={{ 
                                        padding: '16px', backgroundColor: alert.type === 'warning' ? 'var(--color-error-container)' : 'var(--color-secondary-container)', 
                                        borderRadius: '16px', marginBottom: '12px', display: 'flex', gap: '12px'
                                    }}>
                                        <Bell size={20} color={alert.type === 'warning' ? 'var(--color-error)' : 'var(--color-secondary)'} />
                                        <div>
                                            <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-on-surface)' }}>{alert.message}</p>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--color-outline)', marginTop: '4px', display: 'block' }}>{new Date(alert.timestamp).toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.5 }}>
                                    <Bell size={32} style={{ marginBottom: '12px' }} />
                                    <p>No active alerts</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div style={{ animation: 'fadeIn 0.2s ease-out', textAlign: 'center', paddingTop: '20px' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--color-primary-fixed)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Users size={40} color="var(--color-primary)" />
                            </div>
                            <h3 style={{ margin: 0, fontWeight: 800 }}>Passenger Account</h3>
                            <p style={{ color: 'var(--color-outline)', fontSize: '0.9rem' }}>{user?.email || 'Guest User'}</p>
                            
                            <button onClick={() => navigate('/user-login')} style={{
                                marginTop: '24px', width: '100%', padding: '12px', borderRadius: '12px',
                                border: '1px solid var(--color-error)', color: 'var(--color-error)',
                                background: 'transparent', fontWeight: 700, cursor: 'pointer'
                            }}>
                                Log Out
                            </button>
                        </div>
                    )}
                </div>

                <div style={{ padding: '20px', background: 'var(--color-surface-container-low)', borderTop: '1px solid var(--color-outline-variant)' }}>
                    <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {[
                            { id: 'map', icon: Navigation, label: 'Live Map' },
                            { id: 'schedules', icon: Clock, label: 'Schedules' },
                            { id: 'alerts', icon: Bell, label: 'Alerts' },
                            { id: 'profile', icon: Users, label: 'Profile' },
                        ].map((item) => (
                            <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
                                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
                                borderRadius: '12px', border: 'none', cursor: 'pointer',
                                background: activeTab === item.id ? 'var(--color-primary-fixed)' : 'transparent',
                                color: activeTab === item.id ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
                                fontWeight: activeTab === item.id ? 700 : 500,
                                textAlign: 'left', fontSize: '0.95rem',
                                transition: 'all 0.2s'
                            }}>
                                <item.icon size={20} fill={activeTab === item.id ? 'currentColor' : 'none'} />
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </aside>

            {/* ── Main Map Content ──────────────────────────────────── */}
            <main className="main-content">
                <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                    <TransitMap 
                        vehicles={vehicles} 
                        userLocation={userLocation} 
                        selectedBusId={selectedBusId}
                        onSelect={setSelectedBusId}
                    />
                </div>

                {/* Floating Map Controls */}
                <div style={{ 
                    position: 'absolute', top: '24px', left: '24px', right: '24px', 
                    display: 'flex', justifyContent: 'space-between', pointerEvents: 'none',
                    zIndex: 10
                }}>
                    <div style={{ 
                        background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', 
                        padding: '10px 18px', borderRadius: '14px', border: '1px solid var(--color-outline-variant)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '12px',
                        pointerEvents: 'auto'
                    }}>
                        <div style={{ width: '10px', height: '10px', background: 'var(--color-green-500)', borderRadius: '50%', boxShadow: '0 0 8px var(--color-green-300)' }}></div>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-on-surface)' }}>Network Status: Optimal</span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '12px', pointerEvents: 'auto' }}>
                        <button style={{ 
                            background: 'white', border: '1px solid var(--color-outline-variant)', 
                            width: '48px', height: '48px', borderRadius: '14px', display: 'flex', 
                            alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
                        }}>
                            <Filter size={20} />
                        </button>
                        <button 
                            onClick={() => setSelectedBusId(null)}
                            style={{ 
                                background: 'var(--color-primary)', border: 'none', color: 'white',
                                padding: '0 24px', height: '48px', borderRadius: '14px', display: 'flex', 
                                alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 700,
                                boxShadow: '0 10px 24px rgba(0, 74, 198, 0.25)'
                            }}
                        >
                            <Navigation size={20} fill="white" />
                            Center Map
                        </button>
                    </div>
                </div>

                {/* Mobile Overlays (Handled via CSS Media Queries) */}
                <div className="mobile-overlay">
                    <header style={{
                        position: 'absolute', top: '16px', left: '16px', right: '16px', zIndex: 10,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '0 16px', height: '56px',
                        backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(12px)',
                        borderRadius: '16px', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                    }}>
                        <button onClick={() => setSidebarOpen(true)} style={{ background: 'transparent', border: 'none', color: 'var(--color-primary)' }}><Menu size={24} /></button>
                        <div style={{ fontWeight: 900, fontSize: '1.25rem', color: 'var(--color-primary)', letterSpacing: '-0.04em' }}>TransitSync</div>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--color-primary-fixed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Search size={18} color="var(--color-primary)" />
                        </div>
                    </header>

                    <div style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 20,
                        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(16px)', 
                        borderTopLeftRadius: '32px', borderTopRightRadius: '32px',
                        padding: '16px 20px 80px', boxShadow: '0 -10px 40px rgba(0,0,0,0.1)',
                        maxHeight: '60vh', overflowY: 'auto'
                    }}>
                        <div style={{ width: '40px', height: '4px', background: 'var(--color-outline-variant)', borderRadius: '2px', margin: '0 auto 16px' }}></div>
                        
                        {activeTab === 'map' && (
                            <>
                                <h2 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '16px', color: 'var(--color-on-surface)' }}>Nearby Now</h2>
                                <div style={{ display: 'flex', overflowX: 'auto', gap: '12px', paddingBottom: '8px', scrollSnapType: 'x mandatory' }}>
                                    {nearbyBuses.map(bus => (
                                        <div key={bus.deviceId} onClick={() => setSelectedBusId(bus.deviceId)} style={{ minWidth: '280px', scrollSnapAlign: 'start' }}>
                                            <BusCard 
                                                bus={bus} 
                                                distKm={bus.distKm ?? 0} 
                                                eta={bus.eta ?? 0} 
                                                isSelected={selectedBusId === bus.deviceId}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {activeTab === 'schedules' && (
                            <>
                                <h2 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '16px', color: 'var(--color-on-surface)' }}>Route Schedules</h2>
                                {filteredRoutes.map(route => (
                                    <div key={route.route_id} style={{ 
                                        padding: '16px', backgroundColor: 'var(--color-surface-container-low)', 
                                        borderRadius: '16px', marginBottom: '12px', border: '1px solid var(--color-outline-variant)'
                                    }}>
                                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{route.name}</h3>
                                        <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'var(--color-outline)' }}>{Object.keys(route.stops || {}).length} Stops • 15m Intervals</p>
                                    </div>
                                ))}
                            </>
                        )}

                        {activeTab === 'alerts' && (
                            <>
                                <h2 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '16px', color: 'var(--color-on-surface)' }}>System Alerts</h2>
                                {alerts.map((alert, idx) => (
                                    <div key={idx} style={{ 
                                        padding: '12px 16px', backgroundColor: 'var(--color-surface-container-low)', 
                                        borderLeft: `4px solid ${alert.type === 'warning' ? 'var(--color-error)' : 'var(--color-primary)'}`,
                                        borderRadius: '8px', marginBottom: '10px'
                                    }}>
                                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>{alert.message}</p>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>

                    <nav style={{
                        position: 'absolute', bottom: 0, left: 0, width: '100%', zIndex: 30,
                        display: 'flex', justifyContent: 'space-around', padding: '12px 16px 24px',
                        backgroundColor: 'white', borderTop: '1px solid var(--color-outline-variant)'
                    }}>
                        <button 
                            onClick={() => setActiveTab('map')}
                            style={{ color: activeTab === 'map' ? 'var(--color-primary)' : 'var(--color-outline)', border: 'none', background: 'none', cursor: 'pointer' }}
                        >
                            <Navigation size={26} fill={activeTab === 'map' ? 'currentColor' : 'none'} />
                        </button>
                        <button 
                            onClick={() => setActiveTab('schedules')}
                            style={{ color: activeTab === 'schedules' ? 'var(--color-primary)' : 'var(--color-outline)', border: 'none', background: 'none', cursor: 'pointer' }}
                        >
                            <Clock size={26} fill={activeTab === 'schedules' ? 'currentColor' : 'none'} />
                        </button>
                        <button 
                            onClick={() => setActiveTab('alerts')}
                            style={{ color: activeTab === 'alerts' ? 'var(--color-primary)' : 'var(--color-outline)', border: 'none', background: 'none', cursor: 'pointer' }}
                        >
                            <Bell size={26} fill={activeTab === 'alerts' ? 'currentColor' : 'none'} />
                        </button>
                        <button 
                            onClick={() => setActiveTab('profile')}
                            style={{ color: activeTab === 'profile' ? 'var(--color-primary)' : 'var(--color-outline)', border: 'none', background: 'none', cursor: 'pointer' }}
                        >
                            <Users size={26} fill={activeTab === 'profile' ? 'currentColor' : 'none'} />
                        </button>
                    </nav>
                </div>
            </main>
        </div>
    );
};

export default UserDashboard;
