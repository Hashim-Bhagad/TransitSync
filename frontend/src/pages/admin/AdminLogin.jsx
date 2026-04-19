import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';

const AdminLogin = () => {
    const { loginWithGoogle, refreshUser } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            const user = await loginWithGoogle();
            
            // Register or verify on backend
            // In a real production scenario, admins are usually pre-created rather than auto signup
            await api.post('/auth/signup', {
                name: user.displayName,
                phone: user.phoneNumber || '',
                role: 'admin'
            });

            // Refresh user to get the newly assigned 'admin' claim
            await refreshUser();

            navigate('/admin');
        } catch (error) {
            console.error("Login failed", error);
            alert("Failed to login as admin.");
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px', width: '100%' }}>
                <ShieldCheck size={48} color="var(--color-accent-cyan)" style={{ marginBottom: '24px' }} />
                <h1 style={{ marginBottom: '8px' }}>Admin Portal</h1>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '32px' }}>
                    Sign in to access system dashboard and manage the transit network.
                </p>
                <button className="btn btn-primary" onClick={handleLogin} style={{ width: '100%', height: '56px', fontSize: '1.1rem' }}>
                   <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{width: 24, height: 24}}/>
                   Sign in with Google
                </button>
            </div>
        </div>
    );
};

export default AdminLogin;
