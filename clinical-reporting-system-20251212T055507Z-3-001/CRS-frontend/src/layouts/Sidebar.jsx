import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchSystemProfile } from '../services/systemProfileApi';
import './Sidebar.css';

const Sidebar = () => {
    const { user } = useAuth();
    const [systemName, setSystemName] = useState('Clinical System');

    useEffect(() => {
        loadSystemName();
    }, []);

    const loadSystemName = async () => {
        try {
            const profile = await fetchSystemProfile();
            setSystemName(profile.systemName || 'Clinical System');
        } catch (error) {
            console.error('Failed to load system name:', error);
            // Keep default if fetch fails
        }
    };

    const getLinks = (role) => {
        switch (role) {
            case 'admin':
                return [
                    { to: '/admin', label: 'Dashboard' },
                    { to: '/admin/users', label: 'Manage Users' },
                    { to: '/admin/reports', label: 'System Reports' },
                    { to: '/admin/system-profile', label: 'System Profile' },
                    { to: '/admin/settings', label: 'Profile' },
                ];
            case 'doctor':
                return [
                    { to: '/doctor/dashboard', label: 'Dashboard' },
                    { to: '/doctor/appointments', label: 'Appointments' },
                    { to: '/doctor/patients', label: 'My Patients' },
                    { to: '/doctor/lab-request', label: 'Order Lab Test' },
                    { to: '/doctor/lab-reports', label: 'Lab Reports' },
                    { to: '/doctor/profile', label: 'My Profile' },
                ];
            case 'reception':
            case 'receptionist':
                return [
                    { to: '/receptionist', label: 'Dashboard' },
                    { to: '/receptionist/book', label: 'Book Appointment' },
                    { to: '/receptionist/register', label: 'Register New Patient' },
                    { to: '/receptionist/lab-requests', label: 'Lab Requests' },
                ];
            case 'lab':
                return [
                    { to: '/lab/dashboard', label: 'Dashboard' },
                    { to: '/lab/requests', label: 'Lab Test Requests' },
                    { to: '/lab/reports', label: 'Lab Reports' },
                ];
            case 'patient':
                return [
                    { to: '/patient', label: 'Dashboard' },
                    { to: '/patient/appointments', label: 'My Appointments' },
                    { to: '/patient/history', label: 'Medical History' },
                    { to: '/patient/reports', label: 'Lab Reports' },
                    { to: '/patient/settings', label: 'Settings' },
                ];
            default:
                return [];
        }
    };

    const links = getLinks(user?.role);

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="sidebar-title">{systemName}</h1>
            </div>
            <nav className="sidebar-nav">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        end={link.to !== '/' && !link.to.includes('dashboard')} // Approximate 'end' behavior for dashboard roots if needed
                    >
                        {link.label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
