import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../layouts/Sidebar.css';

const ReceptionSidebar = () => {
    const links = [
        { to: '/reception', end: true, label: 'Dashboard' },
        { to: '/reception/patients', label: 'Patients' },
        { to: '/reception/appointments', label: 'Appointments' },
        { to: '/reception/profile', label: 'My Profile' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="sidebar-title">Reception</h1>
            </div>
            <nav className="sidebar-nav">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        end={link.end}
                    >
                        {link.label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default ReceptionSidebar;
