import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../layouts/Sidebar.css'; // Reuse styles

const AdminSidebar = () => {
    const links = [
        { to: '/admin', end: true, label: 'Overview' },
        { to: '/admin/users', label: 'Manage Staff' },
        { to: '/admin/doctors', label: 'Manage Doctors' },
        { to: '/admin/appointments', label: 'Appt Monitor' },
        { to: '/admin/settings', label: 'Settings' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="sidebar-title">Admin Panel</h1>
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

export default AdminSidebar;
