import React, { useState, useEffect } from 'react';
import api from '../../config/api';

import { fetchUsers } from '../../services/adminApi';
import UserTable from '../../admin/components/UserTable';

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
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl">Admin Dashboard</h1>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-100">
                <p className="text-gray-700">
                    Welcome to the Clinical Reporting System (CRS). This platform provides a comprehensive solution for managing
                    patient records, laboratory reports, and staff operations efficiently, ensuring seamless communication
                    between doctors, lab technicians, and receptionists.
                </p>
            </div>
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Total Users</h3>
                    <p className="text-2xl mt-2">{stats.totalUsers}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Active Doctors</h3>
                    <p className="text-2xl mt-2">{stats.activeDoctors}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Total Patients</h3>
                    <p className="text-2xl mt-2">{stats.totalPatients || 0}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Reports Generated</h3>
                    <p className="text-2xl mt-2">{stats.totalReports || 0}</p>
                </div>
            </div>

            <div className="bg-white shadow rounded p-4">
                <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
                <UserTable users={users} showActions={false} />
            </div>
        </div>
    );
};

export default AdminDashboard;
