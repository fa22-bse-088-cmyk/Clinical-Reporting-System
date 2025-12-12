import React from 'react';
import '../styles/DashboardStats.css';

const DashboardStats = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="doctor-stats-grid">
            <div className="stat-card pending">
                <h3>Pending Appointments</h3>
                <p className="value">{stats.pending}</p>
            </div>
            <div className="stat-card completed">
                <h3>Completed Today</h3>
                <p className="value">{stats.completed}</p>
            </div>
            <div className="stat-card cancelled">
                <h3>Cancelled</h3>
                <p className="value">{stats.cancelled}</p>
            </div>
            <div className="stat-card total">
                <h3>Total Patients</h3>
                <p className="value">{stats.totalPatients}</p>
            </div>
        </div>
    );
};

export default DashboardStats;
