import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span className="brand-logo">🏥</span>
                <span>CRS</span>
            </div>
            <div className="navbar-user">
                <div className="nav-action-item" title="Notifications">
                    <span style={{ fontSize: '1.2rem' }}>🔔</span>
                    <span className="notification-badge">3</span>
                </div>

                <div className="user-info">
                    <span className="user-name">{user?.name || 'Guest'}</span>
                    <span className="user-role">{user?.role?.replace('_', ' ') || 'Visitor'}</span>
                </div>

                <button onClick={logout} className="logout-btn" title="Logout">
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
