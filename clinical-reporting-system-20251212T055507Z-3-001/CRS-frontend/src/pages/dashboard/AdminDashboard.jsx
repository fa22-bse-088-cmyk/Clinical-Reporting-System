import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import { fetchUsers } from '../../services/adminApi';
import UserTable from '../../admin/components/UserTable';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalUsers: 0, activeDoctors: 0 });
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const loadInitData = async () => {
            try {
                const [statsRes, usersRes] = await Promise.all([
                    api.get('/system/stats'),
                    fetchUsers()
                ]);
                setStats(statsRes.data);
                setUsers(usersRes);
            } catch (error) {
                console.error('Failed to load dashboard data', error);
            }
        };
        loadInitData();
    }, []);

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Admin Dashboard</h1>
            </div>

            <div className="welcome-card">
                <p className="welcome-text">
                    Welcome to the Clinical Reporting System (CRS). This platform provides a comprehensive solution for managing
                    patient records, laboratory reports, and staff operations efficiently, ensuring seamless communication
                    between doctors, lab technicians, and receptionists.
                </p>
            </div>

            <div className="stats-grid">
                <div className="stat-card users">
                    <div className="stat-header">
                        <span className="stat-icon">👥</span>
                    </div>
                    <h3 className="stat-label">Total Users</h3>
                    <p className="stat-value">{stats.totalUsers}</p>
                </div>

                <div className="stat-card doctors">
                    <div className="stat-header">
                        <span className="stat-icon">👨‍⚕️</span>
                    </div>
                    <h3 className="stat-label">Active Doctors</h3>
                    <p className="stat-value">{stats.activeDoctors}</p>
                </div>

                <div className="stat-card patients">
                    <div className="stat-header">
                        <span className="stat-icon">🏥</span>
                    </div>
                    <h3 className="stat-label">Total Patients</h3>
                    <p className="stat-value">{stats.totalPatients || 0}</p>
                </div>

                <div className="stat-card reports">
                    <div className="stat-header">
                        <span className="stat-icon">📊</span>
                    </div>
                    <h3 className="stat-label">Reports Generated</h3>
                    <p className="stat-value">{stats.totalReports || 0}</p>
                </div>
            </div>

            <div className="recent-users-section">
                <h3 className="section-title">Recent Users</h3>
                <UserTable users={users} showActions={false} />
            </div>
        </div>
    );
};

export default AdminDashboard;
