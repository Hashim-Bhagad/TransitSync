import { 
    ArrowLeft, Bell, SlidersHorizontal, MapPin, Clock, User, 
    ChevronDown, Star, AlertTriangle, Bus, Wifi, Search, Hash,
    Navigation, Map, ChevronRight, LocateFixed
} from 'lucide-react';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useVehicleTracking } from '../../hooks/useVehicleTracking';
import './RouteSearch.css';

const stopsData = [
    {
        id: 1,
        name: 'Central Terminal',
        desc: 'South Portal • Bay A',
        time: '10:05 AM',
        status: 'Departed',
        statusCode: 'departed'
    },
    {
        id: 2,
        name: 'North Station',
        desc: 'Arrival in 4 mins',
        time: '10:15 AM',
        status: 'On Time',
        statusCode: 'on-time',
        active: true
    },
    {
        id: 3,
        name: 'Bridge Street',
        desc: 'East River Crossing',
        time: '10:28 AM',
        status: '2 Min Delay',
        statusCode: 'delayed'
    },
    {
        id: 4,
        name: 'Exchange Square',
        desc: 'Financial District',
        time: '10:42 AM',
        status: 'On Time',
        statusCode: 'on-time'
    },
    {
        id: 5,
        name: 'Waterfront Plaza',
        desc: 'End of Route',
        time: '10:55 AM',
        status: 'On Time',
        statusCode: 'on-time'
    }
];

const RouteSearch = () => {
    const navigate = useNavigate();
    const { location: userLocation } = useGeolocation();
    const { vehicles, loading } = useVehicleTracking(userLocation);
    const [destination, setDestination] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = () => {
        if (!destination) return;
        setIsSearching(true);
        // In a real app, this would query a routing engine
    };

    // Helper to calculate distance
    const getDist = (bus) => {
        if (!userLocation) return Infinity;
        const R = 6371;
        const dLat = ((bus.lat - userLocation.lat) * Math.PI) / 180;
        const dLng = ((bus.lng - userLocation.lng) * Math.PI) / 180;
        const s = Math.sin(dLat / 2) ** 2 + Math.cos((userLocation.lat * Math.PI) / 180) * Math.cos((bus.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
    };

    // Find nearest buses based on distance
    const suggestedRoutes = React.useMemo(() => {
        if (!isSearching || !userLocation) return [];
        return Object.values(vehicles)
            .map(v => {
                const distKm = getDist(v);
                return {
                    ...v,
                    distKm,
                    startStop: `Bus Stop (${Math.round(distKm * 1000)}m away)`,
                    arrivalIn: Math.floor(distKm * 5) + 2, // Simple ETA heuristic
                    direction: 'Towards Central Station'
                };
            })
            .sort((a, b) => a.distKm - b.distKm)
            .slice(0, 3);
    }, [isSearching, vehicles, userLocation]);

    return (
        <div style={{ position: 'relative', width: '100%', minHeight: '100vh', backgroundColor: 'var(--color-surface-bright)', paddingBottom: '100px' }}>
            
            {/* Top AppBar */}
            <header style={{ 
                position: 'sticky', top: 0, zIndex: 100, display: 'flex', flexDirection: 'column',
                padding: '16px 24px', backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--color-outline-variant)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <button 
                        onClick={() => navigate('/user')}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', padding: '8px', borderRadius: '50%' }}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h1 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--color-on-surface)', fontWeight: 700 }}>Find Route</h1>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* From Input */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'var(--color-surface-container-highest)', padding: '12px 16px', borderRadius: '1rem' }}>
                        <LocateFixed size={18} color="var(--color-primary)" />
                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-on-surface)' }}>
                            {userLocation ? 'Your Current Location' : 'Detecting location...'}
                        </span>
                    </div>

                    {/* To Input */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'var(--color-surface-container-highest)', padding: '2px 16px', borderRadius: '1rem', border: '2px solid var(--color-primary-container)' }}>
                        <MapPin size={18} color="var(--color-outline-variant)" />
                        <input 
                            type="text"
                            placeholder="Where to?"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', padding: '12px 0', fontSize: '1rem', fontWeight: 600, color: 'var(--color-on-surface)' }}
                        />
                        {destination && (
                            <button onClick={handleSearch} style={{ background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                                Go
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <main style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
                
                {!isSearching ? (
                    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--color-outline)' }}>
                        <div style={{ backgroundColor: 'var(--color-primary-container)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto' }}>
                            <Navigation size={40} color="var(--color-primary)" />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-on-surface)', marginBottom: '8px' }}>Plan your trip</h2>
                        <p style={{ fontSize: '1rem', fontWeight: 500 }}>Enter a destination to find the best <br/> routes and live bus timings.</p>
                        
                        <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <HomeCategory label="Home" icon={<Star size={18} />} />
                            <HomeCategory label="Work" icon={<Clock size={18} />} />
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-on-surface)' }}>Recommended Routes</h3>
                        
                        {suggestedRoutes.map((route, i) => (
                            <div 
                                key={route.deviceId} 
                                onClick={() => navigate('/user', { state: { selectedBusId: route.deviceId } })}
                                style={{ 
                                    backgroundColor: 'var(--color-surface-container-lowest)', 
                                    borderRadius: '1.5rem', padding: '20px', 
                                    border: '1px solid var(--color-glass-border)',
                                    cursor: 'pointer',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    transition: 'transform 0.2s',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
                                }}
                                onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
                                onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            >
                                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                    <div style={{ backgroundColor: 'var(--color-primary)', color: 'white', width: '56px', height: '56px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.25rem' }}>
                                        {route.busNumber || route.routeId}
                                    </div>
                                    <div>
                                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-on-surface)' }}>{route.direction}</h4>
                                        <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', fontWeight: 500 }}>{route.startStop}</p>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-primary)', lineHeight: 1 }}>{route.arrivalIn}</div>
                                    <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-outline)', textTransform: 'uppercase', marginTop: '4px' }}>MIN</div>
                                </div>
                            </div>
                        ))}

                        {suggestedRoutes.length === 0 && (
                            <p style={{ textAlign: 'center', color: 'var(--color-outline)' }}>No buses found on this route.</p>
                        )}
                    </div>
                )}
            </main>

            {/* Bottom Nav */}
            <nav style={{
                position: 'fixed', bottom: 0, left: 0, width: '100%', zIndex: 60,
                display: 'flex', justifyContent: 'space-around', alignItems: 'center',
                padding: '12px 16px 24px',
                backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(16px)',
                borderTopLeftRadius: '1.5rem', borderTopRightRadius: '1.5rem'
            }}>
                <button 
                    onClick={() => navigate('/user')}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--color-outline)', cursor: 'pointer' }}
                >
                    <Map size={24} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>Explore</span>
                </button>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--color-primary-fixed)', color: 'var(--color-primary)', padding: '6px 20px', borderRadius: '1rem' }}>
                    <Clock size={24} fill="currentColor" strokeWidth={1} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>Schedules</span>
                </div>
                <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'transparent', border: 'none', color: 'var(--color-outline)', cursor: 'pointer' }}>
                    <User size={24} />
                    <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: '4px' }}>Profile</span>
                </button>
            </nav>
        </div>
    );
};

const HomeCategory = ({ label, icon }) => (
    <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', border: '1px solid var(--color-glass-border)', cursor: 'pointer' }}>
        <div style={{ color: 'var(--color-primary)' }}>{icon}</div>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-on-surface)' }}>{label}</span>
    </div>
);

export default RouteSearch;
