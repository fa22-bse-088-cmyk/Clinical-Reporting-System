import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchSystemProfile } from '../services/systemProfileApi';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [systemName, setSystemName] = useState('CRS');

    useEffect(() => {
        loadSystemName();
    }, []);

    const loadSystemName = async () => {
        try {
            const profile = await fetchSystemProfile();
            // Extract initials or use first word of system name
            const name = profile.systemName || 'CRS';
            const initials = name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 3);
            setSystemName(initials || name.slice(0, 3).toUpperCase());
        } catch (error) {
            console.error('Failed to load system name:', error);
            // Keep default 'CRS' if fetch fails
        }
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span className="brand-logo">🏥</span>
                <div className="brand-text">
                    <span className="brand-name">{systemName}</span>
                    <span className="brand-subtitle">Clinical Reporting System</span>
                </div>
            </div>
            <div className="navbar-user">
                <div className="user-info">
                    <span className="user-name">{user?.name || 'Guest'}</span>
                    <span className="user-role">{user?.role?.toUpperCase() || 'VISITOR'}</span>
                </div>

                <button onClick={logout} className="logout-btn" title="Logout">
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
