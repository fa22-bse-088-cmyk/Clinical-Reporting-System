import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchDoctors, fetchDoctorAppointments, getLabTests } from '../../doctor/../services/doctorApi';
import '../../doctor/styles/DoctorDashboard.css';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        todayAppointments: 0,
        pendingReports: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            if (!user) return;
            try {
                // Get Doctor Profile
                const doctors = await fetchDoctors();
                const myProfile = doctors.find(d => d.userId._id === user.id || d.userId._id === user._id || d.userId === user.id);

                if (!myProfile) return;

                // Fetch data
                const [appointments, tests] = await Promise.all([
                    fetchDoctorAppointments(myProfile._id),
                    getLabTests({ doctorId: myProfile._id })
                ]);

                // Calculate Today's Appointments
                const today = new Date().toDateString();
                const todayCount = appointments.filter(appt =>
                    new Date(appt.date).toDateString() === today &&
                    appt.status !== 'Cancelled'
                ).length;

                // Calculate Pending Reports (tests that are not completed/verified)
                const pendingCount = tests.filter(test =>
                    !['completed', 'verified'].includes(test.status)
                ).length;

                setStats({
                    todayAppointments: todayCount,
                    pendingReports: pendingCount
                });
            } catch (error) {
                console.error("Failed to load dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, [user]);

    // Time-based greeting logic
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <div className="doctor-dashboard">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Doctor Dashboard</h1>
                <p className="dashboard-subtitle">{getGreeting()}, Dr. {user?.name || 'User'}</p>
            </div>

            <div className="stats-grid">
                {/* Appointments Card */}
                <div className="stat-card">
                    <div>
                        <div className="stat-header">
                            <h3 className="stat-title">Today's Appointments</h3>
                            <div className="stat-icon-wrapper icon-blue">
                                📅
                            </div>
                        </div>
                        <p className="stat-value">{loading ? '-' : stats.todayAppointments}</p>
                        <p className="stat-desc">Scheduled for today</p>
                    </div>
                    <div className="stat-actions">
                        <button className="btn-action btn-primary">View Appointments</button>
                    </div>
                </div>

                {/* Reports Card */}
                <div className="stat-card">
                    <div>
                        <div className="stat-header">
                            <h3 className="stat-title">Pending Reports</h3>
                            <div className="stat-icon-wrapper icon-orange">
                                📝
                            </div>
                        </div>
                        <p className="stat-value">{loading ? '-' : stats.pendingReports}</p>
                        <p className="stat-desc">Awaiting verification</p>
                    </div>
                    <div className="stat-actions">
                        <button className="btn-action btn-outline">Review Reports</button>
                    </div>
                </div>
            </div>

            <div className="welcome-section">
                <span className="welcome-icon">👋</span>
                <h3 className="welcome-title">Have a great day, Dr. {user?.name?.split(' ')[0]}!</h3>
                <p className="welcome-text">
                    {stats.todayAppointments > 0
                        ? `You have ${stats.todayAppointments} appointments pending your attention today.`
                        : "You're all caught up! No appointments scheduled for today."}
                </p>
            </div>
        </div>
    );
};

export default DoctorDashboard;
