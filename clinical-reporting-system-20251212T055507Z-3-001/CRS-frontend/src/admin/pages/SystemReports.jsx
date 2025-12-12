import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../services/adminApi';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const SystemReports = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReportData = async () => {
            try {
                const res = await api.get('/system/stats');
                setStats(res.data);
            } catch (err) {
                console.error("Failed to load reports", err);
            } finally {
                setLoading(false);
            }
        };
        fetchReportData();
    }, []);

    if (loading) return <div>Loading reports...</div>;
    if (!stats) return <div>Failed to load data.</div>;

    // Transform roleStats object { doctor: 5, patient: 10 } into array [{name: 'Doctor', value: 5}, ...]
    const roleData = stats.roleStats ? Object.keys(stats.roleStats).map(role => ({
        name: role.charAt(0).toUpperCase() + role.slice(1),
        value: stats.roleStats[role]
    })) : [];

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">System Reports</h1>

            <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded shadow cursor-pointer hover:shadow-lg transition-shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
                    <p className="text-3xl font-bold mt-2">{stats.totalUsers}</p>
                </div>
                <div className="bg-white p-6 rounded shadow cursor-pointer hover:shadow-lg transition-shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Active Doctors</h3>
                    <p className="text-3xl font-bold mt-2">{stats.activeDoctors}</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded shadow">
                <h3 className="text-lg font-semibold mb-4">User Distribution by Role</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={roleData}
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                label
                            >
                                {roleData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default SystemReports;
