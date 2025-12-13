import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../layouts/Sidebar.css';

const PatientSidebar = () => {
    const links = [
        { to: '/patient', end: true, label: 'Dashboard' },
        { to: '/patient/appointments', label: 'My Appointments' },
        { to: '/patient/prescriptions', label: 'Prescriptions' },
        { to: '/patient/reports', label: 'Lab Reports' },
        { to: '/patient/history', label: 'Medical History' },
        { to: '/patient/settings', label: 'Settings' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="sidebar-title">My Health</h1>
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

export default PatientSidebar;
