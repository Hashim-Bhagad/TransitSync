import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { BarChart3, Users, Route, Bus, Activity } from 'lucide-react';
import TransitMap from '../../components/map/TransitMap';
import { useVehicleTracking } from '../../hooks/useVehicleTracking';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('analytics');
    const [analytics, setAnalytics] = useState(null);
    const [routes, setRoutes] = useState({});
    const [drivers, setDrivers] = useState({});
    const [selectedBusId, setSelectedBusId] = useState(null);
    
    // Custom hook handling Firebase RTDB listener behind the scenes
    const { vehicles } = useVehicleTracking();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                if (activeTab === 'analytics') {
                    const { data } = await api.get('/admin/analytics');
                    setAnalytics(data);
                } else if (activeTab === 'routes') {
                    const { data } = await api.get('/routes');
                    setRoutes(data || {});
                } else if (activeTab === 'drivers') {
                    const { data } = await api.get('/admin/drivers');
                    setDrivers(data || {});
                }
            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
            }
        };
        fetchDashboardData();
    }, [activeTab]);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg-primary)' }}>
            {/* Sidebar */}
            <div style={{ width: '250px', backgroundColor: 'var(--color-bg-secondary)', borderRight: '1px solid var(--color-glass-border)', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h2 style={{ marginBottom: '24px', fontSize: '1.2rem', color: 'var(--color-accent-cyan)' }}>TransitSync Admin</h2>
                
                <button 
                  onClick={() => setActiveTab('analytics')} 
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', background: activeTab === 'analytics' ? 'var(--color-accent-cyan)' : 'transparent', color: activeTab === 'analytics' ? 'white' : 'var(--color-text-primary)', border: 'none', textAlign: 'left', fontWeight: '500' }}>
                    <BarChart3 size={20} /> Analytics
                </button>
                <button 
                  onClick={() => setActiveTab('routes')} 
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', background: activeTab === 'routes' ? 'var(--color-accent-cyan)' : 'transparent', color: activeTab === 'routes' ? 'white' : 'var(--color-text-primary)', border: 'none', textAlign: 'left', fontWeight: '500' }}>
                    <Route size={20} /> Routes Management
                </button>
                <button 
                  onClick={() => setActiveTab('drivers')} 
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', background: activeTab === 'drivers' ? 'var(--color-accent-cyan)' : 'transparent', color: activeTab === 'drivers' ? 'white' : 'var(--color-text-primary)', border: 'none', textAlign: 'left', fontWeight: '500' }}>
                    <Users size={20} /> Drivers
                </button>
                <button 
                  onClick={() => setActiveTab('vehicles')} 
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', background: activeTab === 'vehicles' ? 'var(--color-accent-cyan)' : 'transparent', color: activeTab === 'vehicles' ? 'white' : 'var(--color-text-primary)', border: 'none', textAlign: 'left', fontWeight: '500' }}>
                    <Activity size={20} /> Live Vehicles
                </button>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
                {activeTab === 'analytics' && (
                    <div>
                        <h1 style={{ marginBottom: '32px' }}>System Overview</h1>
                        {analytics ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                                <div className="glass-panel" style={{ padding: '24px' }}>
                                    <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Total Active Vehicles</div>
                                    <div style={{ fontSize: '36px', fontWeight: '600' }}>{analytics.active_vehicles || 0}</div>
                                </div>
                                <div className="glass-panel" style={{ padding: '24px' }}>
                                    <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Total Trips</div>
                                    <div style={{ fontSize: '36px', fontWeight: '600' }}>{analytics.total_trips || 0}</div>
                                </div>
                                <div className="glass-panel" style={{ padding: '24px' }}>
                                    <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Average Speed</div>
                                    <div style={{ fontSize: '36px', fontWeight: '600' }}>{analytics.avg_speed || 0} km/h</div>
                                </div>
                                <div className="glass-panel" style={{ padding: '24px' }}>
                                    <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>On-Time Rating</div>
                                    <div style={{ fontSize: '36px', fontWeight: '600', color: 'var(--color-accent-green)' }}>{analytics.on_time_percentage || 0}%</div>
                                </div>
                            </div>
                        ) : (
                            <p>Loading analytics...</p>
                        )}
                    </div>
                )}

                {activeTab === 'routes' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                            <h1>Routes Management</h1>
                            <button className="btn btn-primary">Create Route</button>
                        </div>
                        <div className="glass-panel" style={{ padding: '24px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                        <th style={{ padding: '12px' }}>ID</th>
                                        <th style={{ padding: '12px' }}>Name</th>
                                        <th style={{ padding: '12px' }}>Origin</th>
                                        <th style={{ padding: '12px' }}>Destination</th>
                                        <th style={{ padding: '12px' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(routes).map(([id, info]) => (
                                        <tr key={id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '12px' }}>{id.slice(0, 6)}...</td>
                                            <td style={{ padding: '12px' }}>{info.name}</td>
                                            <td style={{ padding: '12px' }}>{info.origin}</td>
                                            <td style={{ padding: '12px' }}>{info.destination}</td>
                                            <td style={{ padding: '12px', color: info.is_active ? 'var(--color-accent-green)' : 'var(--color-text-secondary)' }}>
                                                {info.is_active ? 'Active' : 'Inactive'}
                                            </td>
                                        </tr>
                                    ))}
                                    {Object.keys(routes).length === 0 && (
                                        <tr><td colSpan="5" style={{ padding: '24px', textAlign: 'center' }}>No routes found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'drivers' && (
                    <div>
                        <h1 style={{ marginBottom: '32px' }}>Drivers Directory</h1>
                        <div className="glass-panel" style={{ padding: '24px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                        <th style={{ padding: '12px' }}>Name</th>
                                        <th style={{ padding: '12px' }}>Phone</th>
                                        <th style={{ padding: '12px' }}>License</th>
                                        <th style={{ padding: '12px' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(drivers).map(([id, info]) => (
                                        <tr key={id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '12px' }}>{info.name || 'Unknown'}</td>
                                            <td style={{ padding: '12px' }}>{info.phone || 'N/A'}</td>
                                            <td style={{ padding: '12px' }}>{info.license_number || 'N/A'}</td>
                                            <td style={{ padding: '12px' }}><button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '14px' }}>Edit</button></td>
                                        </tr>
                                    ))}
                                    {Object.keys(drivers).length === 0 && (
                                        <tr><td colSpan="4" style={{ padding: '24px', textAlign: 'center' }}>No drivers registered.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'vehicles' && (
                    <div style={{ height: 'calc(100vh - 120px)' }}>
                        <h1 style={{ marginBottom: '16px' }}>Network Map</h1>
                        <div className="glass-panel" style={{ width: '100%', height: '100%', overflow: 'hidden', padding: 0 }}>
                            <TransitMap 
                                vehicles={vehicles} 
                                selectedBusId={selectedBusId}
                                onSelect={setSelectedBusId}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
