import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../layouts/Sidebar.css'; // Reuse styles

const DoctorSidebar = () => {
    const links = [
        { to: '/doctor', end: true, label: 'Dashboard' },
        { to: '/doctor/appointments', label: 'My Schedule' },
        { to: '/doctor/profile', label: 'My Profile' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="sidebar-title">Doctor Portal</h1>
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

export default DoctorSidebar;
