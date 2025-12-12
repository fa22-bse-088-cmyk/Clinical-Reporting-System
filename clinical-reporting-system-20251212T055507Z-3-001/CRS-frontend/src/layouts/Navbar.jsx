import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span>🏥 CRS</span>
            </div>
            <div className="navbar-user">
                <div className="notifications-icon" style={{ marginRight: '1rem', cursor: 'pointer', fontSize: '1.2rem' }} title="Notifications">
                    🔔 <span style={{ fontSize: '0.6rem', verticalAlign: 'top', backgroundColor: 'red', color: 'white', borderRadius: '50%', padding: '0.1rem 0.3rem' }}>3</span>
                </div>
                <div className="user-info">
                    <span className="user-name">{user?.name}</span>
                    <span className="user-role">{user?.role?.replace('_', ' ')}</span>
                </div>
                <button onClick={logout} className="logout-btn" title="Logout">
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
