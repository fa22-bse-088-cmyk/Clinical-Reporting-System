import React from 'react';
import '../styles/DashboardStats.css';

const DashboardStats = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="patient-stats-grid">
            <div className="stat-card">
                <h3>Upcoming Visits</h3>
                <p className="value">{stats.upcoming}</p>
            </div>
            <div className="stat-card">
                <h3>Reports Available</h3>
                <p className="value">{stats.reports}</p>
            </div>
            <div className="stat-card">
                <h3>Pending Reports</h3>
                <p className="value">{stats.pendingReports}</p>
            </div>
        </div>
    );
};

export default DashboardStats;
