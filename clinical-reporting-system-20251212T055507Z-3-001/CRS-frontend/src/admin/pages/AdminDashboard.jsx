import React, { useEffect, useState } from 'react';
import { FiActivity, FiUsers, FiCalendar, FiDollarSign, FiTrendingUp, FiAlertCircle } from 'react-icons/fi';
import { fetchStats } from '../../services/adminApi';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeDoctors: 0,
        appointmentsToday: 0,
        revenue: 0,
        growth: 0
    });
    const [loading, setLoading] = useState(true);
    const [recentActivity, setRecentActivity] = useState([
        {
            id: 1,
            time: '10:30 AM',
            type: 'appointment',
            title: 'New Appointment',
            description: 'Dr. Smith added a new prescription for John Doe',
            icon: <FiActivity />
        },
        {
            id: 2,
            time: '09:15 AM',
            type: 'registration',
            title: 'New Patient',
            description: 'Jane Doe registered as a new patient',
            icon: <FiUsers />
        },
        {
            id: 3,
            time: 'Yesterday',
            type: 'system',
            title: 'System Update',
            description: 'Scheduled maintenance completed successfully',
            icon: <FiAlertCircle />
        },
        {
            id: 4,
            time: 'Yesterday',
            type: 'payment',
            title: 'Payment Received',
            description: 'Payment of $150 received from Robert Johnson',
            icon: <FiDollarSign />
        }
    ]);

    useEffect(() => {
        // Simulate API call
        const loadData = async () => {
            try {
                const data = await fetchStats();
                setStats({
                    totalUsers: data.totalUsers || 0,
                    activeDoctors: data.activeDoctors || 0,
                    appointmentsToday: data.appointmentsToday || 0,
                    revenue: data.revenue || 0,
                    growth: data.growth || 0
                });
            } catch (error) {
                console.error('Error loading dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const statsCards = [
        {
            title: 'Total Users',
            value: stats.totalUsers,
            change: 12,
            icon: <FiUsers className="stat-icon" />,
            color: 'bg-blue-100 text-blue-600'
        },
        {
            title: 'Active Doctors',
            value: stats.activeDoctors,
            change: 5,
            icon: <FiUsers className="stat-icon" />,
            color: 'bg-green-100 text-green-600'
        },
        {
            title: 'Appointments Today',
            value: stats.appointmentsToday,
            change: -2,
            icon: <FiCalendar className="stat-icon" />,
            color: 'bg-purple-100 text-purple-600'
        },
        {
            title: 'Monthly Revenue',
            value: `$${stats.revenue.toLocaleString()}`,
            change: 8,
            icon: <FiDollarSign className="stat-icon" />,
            color: 'bg-yellow-100 text-yellow-600'
        }
    ];

    const getActivityIcon = (type) => {
        switch (type) {
            case 'appointment':
                return <FiActivity className="text-blue-500" />;
            case 'registration':
                return <FiUsers className="text-green-500" />;
            case 'payment':
                return <FiDollarSign className="text-yellow-500" />;
            default:
                return <FiAlertCircle className="text-purple-500" />;
        }
    };

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <div>
                    <h1 className="page-title">Dashboard Overview</h1>
                    <p className="page-subtitle">Welcome back, Admin! Here's what's happening with your clinic today.</p>
                </div>
                <div className="date-picker">
                    <span>Last 7 days</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                {statsCards.map((stat, index) => (
                    <div key={index} className="stat-card">
                        <div className="stat-icon-container" style={{ backgroundColor: stat.color.replace('text-', 'bg-').split(' ')[0] }}>
                            {stat.icon}
                        </div>
                        <div className="stat-content">
                            <p className="stat-value">{stat.value}</p>
                            <h3 className="stat-title">{stat.title}</h3>
                        </div>
                        <div className={`stat-change ${stat.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            <FiTrendingUp className={stat.change >= 0 ? 'text-green-500' : 'text-red-500 transform rotate-180'} />
                            <span>{Math.abs(stat.change)}% {stat.change >= 0 ? 'increase' : 'decrease'}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-content">
                {/* Recent Activity */}
                <div className="recent-activity">
                    <div className="section-header">
                        <h2>Recent Activity</h2>
                        <button className="view-all-btn">View All</button>
                    </div>
                    <div className="activity-list">
                        {recentActivity.map((activity) => (
                            <div key={activity.id} className="activity-item">
                                <div className="activity-icon">
                                    {getActivityIcon(activity.type)}
                                </div>
                                <div className="activity-details">
                                    <h4>{activity.title}</h4>
                                    <p>{activity.description}</p>
                                    <span className="activity-time">{activity.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="quick-stats">
                    <div className="section-header">
                        <h2>Quick Stats</h2>
                    </div>
                    <div className="stats-cards">
                        <div className="stat-mini-card">
                            <div className="stat-mini-icon bg-blue-100">
                                <FiUsers className="text-blue-500" />
                            </div>
                            <div>
                                <p className="stat-mini-value">1,234</p>
                                <p className="stat-mini-title">New Patients</p>
                            </div>
                        </div>
                        <div className="stat-mini-card">
                            <div className="stat-mini-icon bg-green-100">
                                <FiCalendar className="text-green-500" />
                            </div>
                            <div>
                                <p className="stat-mini-value">89%</p>
                                <p className="stat-mini-title">Appointment Rate</p>
                            </div>
                        </div>
                        <div className="stat-mini-card">
                            <div className="stat-mini-icon bg-yellow-100">
                                <FiDollarSign className="text-yellow-500" />
                            </div>
                            <div>
                                <p className="stat-mini-value">$12,450</p>
                                <p className="stat-mini-title">Total Revenue</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
