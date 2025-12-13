import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { fetchDoctors, fetchDoctorAppointments, getLabTests } from '../../services/doctorApi';
import '../../doctor/styles/DoctorDashboard.css';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        todayAppointments: 0,
        pendingReports: 0
    });
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [doctorProfile, setDoctorProfile] = useState(null);

    // Update current time every minute
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const loadStats = async () => {
            console.log("Dashboard: loadStats called. User:", user);
            if (!user) return;
            try {
                // Get Doctor Profile
                const doctors = await fetchDoctors();

                // Robust matching logic
                const myProfile = doctors.find(d => {
                    if (!d.userId) return false;
                    const docUserId = d.userId._id || d.userId;
                    const currentUserId = user._id || user.id;
                    return docUserId?.toString() === currentUserId?.toString();
                });

                console.log('Dashboard: My profile found:', myProfile);

                if (!myProfile) {
                    console.warn("Dashboard: No doctor profile linked to this user.");
                    setLoading(false);
                    return;
                }

                setDoctorProfile(myProfile);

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

        // Reload when page becomes visible again (after navigating back)
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                loadStats();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [user]);

    // Check if doctor is currently available
    const isCurrentlyAvailable = () => {
        if (!doctorProfile?.startTime || !doctorProfile?.endTime) return false;

        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const [startHour, startMin] = doctorProfile.startTime.split(':').map(Number);
        const [endHour, endMin] = doctorProfile.endTime.split(':').map(Number);

        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;

        return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    };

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
                        <button className="btn-action btn-outline" onClick={() => navigate('/doctor/lab-reports')}>Review Reports</button>
                    </div>
                </div>
            </div>

            {/* Availability Status Card */}
            <div className="stat-card" style={{ gridColumn: '1 / -1' }}>
                <div className="stat-header">
                    <h3 className="stat-title">🕐 Doctor Availability Status</h3>
                </div>
                <div style={{
                    padding: '1.5rem',
                    borderRadius: '0.75rem',
                    border: `2px solid ${isCurrentlyAvailable() ? '#10b981' : '#ef4444'}`,
                    backgroundColor: isCurrentlyAvailable() ? '#f0fdf4' : '#fef2f2',
                    textAlign: 'center',
                    marginTop: '1rem'
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                        {isCurrentlyAvailable() ? '✅' : '❌'}
                    </div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        color: isCurrentlyAvailable() ? '#059669' : '#dc2626',
                        marginBottom: '0.5rem'
                    }}>
                        {isCurrentlyAvailable() ? 'Currently Available' : 'Currently Unavailable'}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '0.75rem' }}>
                        {doctorProfile?.startTime && doctorProfile?.endTime ? (
                            <>Working Hours: {doctorProfile.startTime} - {doctorProfile.endTime}</>
                        ) : (
                            'Please set your working hours in Profile Settings'
                        )}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                        Current Time: {currentTime.toLocaleTimeString()}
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
