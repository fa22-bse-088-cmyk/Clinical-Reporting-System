import React, { useEffect, useState } from 'react';
import DashboardStats from '../components/DashboardStats';
import { fetchStats } from '../../services/adminApi';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetchStats().then(data => setStats(data));
    }, []);

    return (
        <div className="admin-dashboard">
            <h1>Admin Dashboard</h1>
            <p className="text-gray mb-4">Welcome back, Administrator.</p>

            <DashboardStats stats={stats} />

            <div className="recent-activity-section bg-white shadow rounded p-4">
                <h2>Recent Activity</h2>
                <ul className="activity-list">
                    <li className="activity-item">
                        <span className="time">10:30 AM</span>
                        <div className="details">
                            <strong>Dr. Smith</strong> added a new prescription.
                        </div>
                    </li>
                    <li className="activity-item">
                        <span className="time">09:15 AM</span>
                        <div className="details">
                            New patient <strong>Jane Doe</strong> registered.
                        </div>
                    </li>
                    <li className="activity-item">
                        <span className="time">Yesterday</span>
                        <div className="details">
                            System maintenance completed.
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default AdminDashboard;
