import React from 'react';
import '../styles/DashboardStats.css';

const DashboardStats = ({ stats }) => {
    if (!stats) return null;

    return (
        <div className="reception-stats-grid">
            <div className="stat-card">
                <h3>Today's Appts</h3>
                <p className="value">{stats.todayAppointments}</p>
            </div>
            <div className="stat-card">
                <h3>New Patients</h3>
                <p className="value">{stats.newPatients}</p>
            </div>
            <div className="stat-card">
                <h3>Active Doctors</h3>
                <p className="value">{stats.activeDoctors}</p>
            </div>
        </div>
    );
};

export default DashboardStats;
