import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * A functional wrapper to protect routes.
 * Ensures the user is logged in, and optionally matches a specific role.
 */
const ProtectedRoute = ({ children, allowedRole }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#06b6d4' }}>
                Loading...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        if (user.role === 'driver') return <Navigate to="/driver" replace />;
        if (user.role === 'user') return <Navigate to="/user" replace />;
        
        // If no valid role or unknown role, go back to landing
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
