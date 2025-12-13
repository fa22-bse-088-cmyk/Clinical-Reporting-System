import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyAppointments, fetchMyLabReports } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';
import '../../patient/styles/PatientDashboard.css';
import '../../patient/styles/PatientAppointments.css'; // Reuse status badge styles

const PatientDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        upcomingAppointments: 0,
        pendingReports: 0
    });
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            if (!user) return;
            try {
                // Find Patient Profile
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    const [appointments, reports] = await Promise.all([
                        fetchMyAppointments(myProfile._id),
                        fetchMyLabReports(myProfile._id)
                    ]);

                    // Upcoming Appointments
                    const now = new Date();
                    const upcomingList = appointments
                        .filter(a => new Date(a.appointmentDate || a.date) >= now && a.status !== 'Cancelled')
                        .sort((a, b) => new Date(a.appointmentDate || a.date) - new Date(b.appointmentDate || b.date));

                    const availableReports = reports.length;

                    setStats({
                        upcomingAppointments: upcomingList.length,
                        availableReports: availableReports
                    });
                    setRecentAppointments(upcomingList);
                }
            } catch (error) {
                console.error("Failed to load patient stats", error);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, [user]);

    const getTimeRemaining = (dateString) => {
        const total = Date.parse(dateString) - Date.parse(new Date());
        const seconds = Math.floor((total / 1000) % 60);
        const minutes = Math.floor((total / 1000 / 60) % 60);
        const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
        const days = Math.floor(total / (1000 * 60 * 60 * 24));

        if (total < 0) return "Started";

        let parts = [];
        if (days > 0) parts.push(`${days}d`);
        if (hours > 0) parts.push(`${hours}h`);
        if (minutes > 0) parts.push(`${minutes}m`);

        return parts.join(' ') || "< 1m";
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Patient Dashboard</h1>
            </div>

            <div className="welcome-card">
                <p className="welcome-text">
                    Welcome to your Patient Portal. Here you can view your upcoming appointments, access your medical history,
                    and download your lab test reports securely. We are committed to providing you with the best healthcare experience.
                </p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon-wrapper icon-blue">
                            📅
                        </div>
                        <span className="stat-title">Upcoming Appointments</span>
                    </div>
                    <div className="stat-value">{loading ? '-' : stats.upcomingAppointments}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon-wrapper icon-indigo">
                            📝
                        </div>
                        <span className="stat-title">Available Lab Reports</span>
                    </div>
                    <div className="stat-value">{loading ? '-' : stats.availableReports}</div>
                </div>
            </div>

            <div className="schedule-section">
                <h3 className="section-title">📅 Upcoming Schedule</h3>
                {loading ? <p>Loading...</p> : (
                    recentAppointments.length > 0 ? (
                        <div className="schedule-grid">
                            {recentAppointments.map((appt) => (
                                <div key={appt._id || appt.id} className="schedule-card">
                                    <div className="schedule-info">
                                        <div className="schedule-date-box">
                                            <span className="schedule-date">
                                                {new Date(appt.appointmentDate || appt.date).toLocaleDateString()}
                                            </span>
                                            <span className="schedule-time">
                                                {new Date(appt.appointmentDate || appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className="schedule-details">
                                            <span className="doctor-name">{appt.doctor?.name || appt.doctorName || 'Unknown Doctor'}</span>
                                            <span className="visit-reason">{appt.reason || 'Check-up'}</span>
                                        </div>
                                    </div>
                                    <div className="schedule-meta">
                                        <span className="time-badge">
                                            {getTimeRemaining(appt.appointmentDate || appt.date)}
                                        </span>
                                        <span className={`status-badge status-${(appt.status || 'booked').toLowerCase()}`}>
                                            {appt.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state-box">
                            <p className="empty-text">No upcoming appointments scheduled.</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default PatientDashboard;
