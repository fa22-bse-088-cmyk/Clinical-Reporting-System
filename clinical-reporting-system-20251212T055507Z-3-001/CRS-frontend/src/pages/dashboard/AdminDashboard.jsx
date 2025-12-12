import React, { useState, useEffect } from 'react';
import api from '../../config/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalUsers: 0, activeDoctors: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/system/stats');
                setStats(response.data);
            } catch (error) {
                console.error('Failed to fetch dashboard stats', error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl">Admin Dashboard</h1>
            </div>
            <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Total Users</h3>
                    <p className="text-2xl mt-2">{stats.totalUsers}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Active Doctors</h3>
                    <p className="text-2xl mt-2">{stats.activeDoctors}</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
