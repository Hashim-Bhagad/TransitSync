import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';

const DriverLogin = () => {
    const { loginWithGoogle, loginWithEmail, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isEmailLogin, setIsEmailLogin] = useState(false);

    const handleGoogleLogin = async () => {
        try {
            const user = await loginWithGoogle();
            await api.post('/auth/signup', {
                name: user.displayName,
                phone: user.phoneNumber || '',
                role: 'driver'
            });
            await refreshUser();
            navigate('/driver');
        } catch (error) {
            console.error("Login failed", error);
            alert("Failed to login. Please try again.");
        }
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        try {
            await loginWithEmail(email, password);
            await refreshUser();
            navigate('/driver');
        } catch (error) {
            console.error("Login failed", error);
            alert("Invalid credentials.");
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px', width: '100%' }}>
                <ShieldCheck size={48} color="var(--color-accent-green)" style={{ marginBottom: '24px' }} />
                <h1 style={{ marginBottom: '8px' }}>Driver Portal</h1>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '32px' }}>
                    Sign in to start your trip and broadcast your location.
                </p>

                {!isEmailLogin ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <button className="btn btn-secondary" onClick={handleGoogleLogin} style={{ width: '100%', height: '56px', fontSize: '1.1rem' }}>
                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{width: 24, height: 24}}/>
                            Sign in with Google
                        </button>
                        <button 
                            className="btn btn-secondary" 
                            onClick={() => setIsEmailLogin(true)}
                            style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)' }}
                        >
                            Sign in with Email
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleEmailLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input 
                                type="email" 
                                className="form-control" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                required 
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input 
                                type="password" 
                                className="form-control" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)}
                                required 
                            />
                        </div>
                        <button className="btn btn-primary" type="submit" style={{ height: '56px' }}>
                            Sign In
                        </button>
                        <button 
                            type="button" 
                            className="btn" 
                            onClick={() => setIsEmailLogin(false)}
                            style={{ background: 'transparent', color: 'var(--color-text-secondary)' }}
                        >
                            Cancel
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default DriverLogin;
