import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, User, Navigation, Anchor } from 'lucide-react';

const Landing = () => {
    const navigate = useNavigate();

    return (
        <div style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-on-surface)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* TopAppBar */}
            <header style={{ width: '100%', position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'var(--color-surface-bright)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', maxWidth: '1280px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ backgroundColor: 'var(--color-primary-container)', padding: '8px', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Bus size={24} color="var(--color-on-primary-container)" />
                        </div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-primary)', fontStyle: 'italic', letterSpacing: '-0.05em', margin: 0 }}>TransitSync</h1>
                    </div>
                    <nav style={{ display: 'flex', gap: '32px' }} className="desktop-only-nav">
                        {/* Desktop links hidden in mobile typically, using mapping for simple web logic */}
                        <a href="#" style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '1.125rem', textDecoration: 'none' }}>Home</a>
                        <a href="#" style={{ color: 'var(--color-outline)', fontWeight: 400, fontSize: '1.125rem', textDecoration: 'none' }}>Schedules</a>
                        <a href="#" style={{ color: 'var(--color-outline)', fontWeight: 400, fontSize: '1.125rem', textDecoration: 'none' }}>About</a>
                    </nav>
                </div>
            </header>

            <style>{`
                @media (max-width: 768px) {
                    .desktop-only-nav { display: none !important; }
                    .grid-portal { grid-template-columns: 1fr !important; }
                    .hero-title { font-size: 3rem !important; }
                    .sub-anchor { flex-direction: column !important; align-items: flex-start !important; }
                }
            `}</style>

            {/* Main Content: Kinetic Sanctuary Canvas */}
            <main style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', position: 'relative', overflow: 'hidden' }}>
                {/* Background Decorative Element (Asymmetric momentum) */}
                <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px', borderRadius: '50%', backgroundColor: 'rgba(0, 74, 198, 0.05)', filter: 'blur(120px)', zIndex: 0 }} />
                <div style={{ position: 'absolute', bottom: '-5%', left: '-10%', width: '500px', height: '500px', borderRadius: '50%', backgroundColor: 'rgba(172, 191, 255, 0.1)', filter: 'blur(100px)', zIndex: 0 }} />
                
                <div style={{ maxWidth: '1152px', width: '100%', zIndex: 1, position: 'relative' }}>
                    <div style={{ textAlign: 'center', marginBottom: '64px' }}>
                        <span style={{ color: 'var(--color-primary)', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: '0.75rem', marginBottom: '16px', display: 'block' }}>Welcome to the future of transit</span>
                        <h2 className="hero-title" style={{ fontSize: '4.5rem', fontWeight: 800, color: 'var(--color-on-surface)', letterSpacing: '-0.05em', marginBottom: '24px', lineHeight: 1.1, margin: '0 auto 24px auto' }}>
                            Your journey, <br/>
                            <span style={{ background: 'linear-gradient(to right, var(--color-primary), var(--color-primary-container))', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                                perfectly synchronized.
                            </span>
                        </h2>
                        <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '1.125rem', maxWidth: '672px', margin: '0 auto', lineHeight: 1.625 }}>
                            Select your portal to begin. Experience real-time precision and effortless navigation designed for the modern commuter and professional driver.
                        </p>
                    </div>

                    {/* Role Selection Grid: Bento Style */}
                    <div className="grid-portal" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: '32px' }}>
                        
                        {/* Passenger Portal Card */}
                        <div style={{ 
                            backgroundColor: 'var(--color-surface-container-lowest)', borderRadius: '2rem', padding: '40px', 
                            display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transition: 'all 0.3s',
                            boxShadow: '0 12px 32px rgba(25, 27, 35, 0.06)', border: '1px solid rgba(195, 198, 215, 0.1)'
                        }}>
                            <div>
                                <div style={{ 
                                    width: '64px', height: '64px', borderRadius: '1rem', backgroundColor: 'var(--color-primary-fixed)', 
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px' 
                                }}>
                                    <User size={32} color="var(--color-primary)" />
                                </div>
                                <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--color-on-surface)', marginBottom: '16px', letterSpacing: '-0.02em', margin: '0 0 16px 0' }}>Passenger Portal</h3>
                                <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '1.125rem', marginBottom: '40px', lineHeight: 1.625 }}>
                                    Plan your journey with precision. Track buses in real-time, save your favorite routes, and get notified of arrivals down to the second.
                                </p>
                            </div>
                            <button 
                                onClick={() => navigate('/user-login')}
                                style={{ 
                                    width: '100%', backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)', 
                                    padding: '20px 32px', borderRadius: '0.75rem', fontWeight: 700, fontSize: '1.125rem', 
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px',
                                    border: 'none', cursor: 'pointer', transition: 'all 0.1s' 
                                }}
                            >
                                Continue as Passenger
                            </button>
                        </div>

                        {/* Driver Portal Card */}
                        <div style={{ 
                            backgroundColor: 'var(--color-surface-container-high)', borderRadius: '2rem', padding: '40px', 
                            display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transition: 'all 0.3s',
                            border: '1px solid rgba(195, 198, 215, 0.1)'
                        }}>
                            <div>
                                <div style={{ 
                                    width: '64px', height: '64px', borderRadius: '1rem', backgroundColor: 'var(--color-secondary-fixed)', 
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px' 
                                }}>
                                    <Navigation size={32} color="var(--color-secondary)" />
                                </div>
                                <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--color-on-surface)', marginBottom: '16px', letterSpacing: '-0.02em', margin: '0 0 16px 0' }}>Driver Portal</h3>
                                <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '1.125rem', marginBottom: '40px', lineHeight: 1.625 }}>
                                    Professional tools for a seamless shift. Access your route schedule, manage trip performance, and communicate with dispatch instantly.
                                </p>
                            </div>
                            <button 
                                onClick={() => navigate('/driver-login')}
                                style={{ 
                                    width: '100%', backgroundColor: 'var(--color-secondary)', color: 'var(--color-on-secondary)', 
                                    padding: '20px 32px', borderRadius: '0.75rem', fontWeight: 700, fontSize: '1.125rem', 
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px',
                                    border: 'none', cursor: 'pointer', transition: 'all 0.1s' 
                                }}
                            >
                                Continue as Driver
                            </button>
                        </div>
                    </div>

                    {/* Subtle Aesthetic Anchor */}
                    <div className="sub-anchor" style={{ 
                        marginTop: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '32px', 
                        padding: '32px', borderRadius: '1.5rem', backgroundColor: 'var(--color-surface-container-low)', border: '1px solid rgba(195, 198, 215, 0.1)' 
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                            <div style={{ display: 'flex', marginLeft: '12px' }}>
                                {/* Fake avatars */}
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid var(--color-surface)', backgroundColor: '#CBD5E1', marginLeft: '-12px', overflow: 'hidden' }}>
                                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDl2JSI52pj0g-dwQnIFoYVmkFfqEc59Uk9SYvCmzPrqeesmbnCh_XPIil_HXS4RZySbDl5qJtIp0C5kAYWFWFtB6Lumr4fuXcf7v5bcDNE8KZUIwDthR4aTiUhL5QEJjrBNQHUL2z8iT1mZpzR-RlOBzidLmKEqPR72tfnQEK-t9MjlaTcQnFSTpwYIY1-msYC3DMJ6bADMJnBYx8udDmpzNuhMLuWyc7hmm03BSWiZWjpGtoirM1L5ewzcSKrknYgFe_nLX4CraC_" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="user" />
                                </div>
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid var(--color-surface)', backgroundColor: '#94A3B8', marginLeft: '-12px', overflow: 'hidden' }}>
                                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBhcrISlwX8DiYnxedLtWZaej0mt70lYjCtQEJXCOef0O589MjaaZhrgZin5VX5rq5pQIGwAHJ58l33yR1cwln_kKbJIJ5auxa7RpEDmOH0W5q6L1tr8mYmk8Dqgb7EMtGgVyj4nGpV78a3ZXJCkxj8_Myo2QPLVVIHf3y2kzQxXUiIQa-Eq06Vwv6frXE-cx1OctIsVNflBcaZPuJxNRSFrdwaxefXq3deqI1m1SyyDHheRLi3gL0isPg9F-gnUTRzYliZeFQfMM6n" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="user" />
                                </div>
                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid var(--color-surface)', backgroundColor: '#64748B', marginLeft: '-12px', overflow: 'hidden' }}>
                                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA4KAm_NJG2XY1BP2ejrDSheNDGvrjob2v0MS-u-T7xacDQ25GJjxbmpYfcgjEEhzskx81MRZnLenhtWVqlgCgsBYlr5THczjYRJ42aCb9jKYgr89k84OwmOYuwo6E_-rReYe-FIpt3vmNhMikx0ClPmXbDfGVmXxcfx5iWNHoNJoCAq3fJHLjXx7U4F0qOd68EZge4ut6ffCSO3H0MRGluTIt8jkWgusQ0ccuYhaTrtUXCoxlftKX2ICCguwUWFRoynE15AP0BKYfR" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="user" />
                                </div>
                            </div>
                            <p style={{ color: 'var(--color-on-surface-variant)', fontWeight: 500, margin: 0 }}>Joined by <span style={{ color: 'var(--color-on-surface)', fontWeight: 700 }}>12,000+</span> daily commuters</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--color-primary)', fontWeight: 700 }}>
                            <span style={{ display: 'none', '@media (min-width: 640px)': { display: 'inline' } }}>Live Network Status:</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px', backgroundColor: 'rgba(0, 74, 198, 0.1)', borderRadius: '9999px', fontSize: '0.75rem' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e', display: 'inline-block' }}></span>
                                99.8% ON TIME
                            </span>
                            {/* Hidden Admin Login Link added for convenience */}
                            <span style={{ marginLeft: '16px', fontSize: '0.75rem', fontWeight: 500, cursor: 'pointer', opacity: 0.5 }} onClick={() => navigate('/admin-login')}>Admin Login</span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer style={{ width: '100%', marginTop: 'auto', backgroundColor: '#f1f5f9' }}>
                <div style={{ width: '100%', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '1280px', margin: '0 auto', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Bus size={20} color="var(--color-primary)" />
                        <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>TransitSync</span>
                    </div>
                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <a href="#" style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, textDecoration: 'none' }}>Terms of Service</a>
                        <a href="#" style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, textDecoration: 'none' }}>Privacy Policy</a>
                        <a href="#" style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, textDecoration: 'none' }}>Accessibility</a>
                    </div>
                    <p style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, margin: 0 }}>© 2024 TransitSync Kinetic Sanctuary. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
