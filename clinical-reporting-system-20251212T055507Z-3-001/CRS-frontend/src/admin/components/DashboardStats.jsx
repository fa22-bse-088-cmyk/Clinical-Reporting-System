import React from 'react';
import '../styles/DashboardStats.css';

const DashboardStats = ({ stats }) => {
    if (!stats) return <div className="loading">Loading stats...</div>;

    return (
        <div className="dashboard-stats">
            <div className="stat-card">
                <h3>Doctors</h3>
                <p className="stat-value">{stats.doctors}</p>
            </div>
            <div className="stat-card">
                <h3>Lab Staff</h3>
                <p className="stat-value">{stats.staff}</p>
            </div>
            <div className="stat-card">
                <h3>Receptionists</h3>
                <p className="stat-value">5</p>
            </div>
            <div className="stat-card">
                <h3>Today's Appts</h3>
                <p className="stat-value">{stats.appointments}</p>
            </div>
        </div>
    );
};

export default DashboardStats;
