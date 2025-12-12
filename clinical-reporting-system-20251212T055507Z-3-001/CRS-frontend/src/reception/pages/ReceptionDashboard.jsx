import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardStats from '../components/DashboardStats';
import AppointmentTable from '../components/AppointmentTable';
import { fetchReceptionStats, fetchAppointments } from '../../services/receptionApi';
import { useReceptionAuth } from '../../auth/ReceptionAuthContext';
import '../styles/ReceptionDashboard.css';

const ReceptionDashboard = () => {
    const { receptionUser } = useReceptionAuth();
    const [stats, setStats] = useState(null);
    const [recentAppointments, setRecentAppointments] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchReceptionStats().then(setStats);
        fetchAppointments().then(data => setRecentAppointments(data.slice(0, 5)));
    }, []);

    return (
        <div className="reception-dashboard">
            <header className="dashboard-header">
                <h1>Welcome, {receptionUser?.name}</h1>
                <p>{new Date().toDateString()}</p>
            </header>

            <DashboardStats stats={stats} />

            <div className="quick-actions">
                <button className="btn btn-primary" onClick={() => navigate('/reception/patients/add')}>
                    + Register New Patient
                </button>
                <button className="btn btn-secondary" onClick={() => navigate('/reception/appointments/book')}>
                    Book Appointment
                </button>
            </div>

            <section className="recent-section">
                <div className="section-head">
                    <h2>Recent Appointments</h2>
                    <button className="btn btn-link" onClick={() => navigate('/reception/appointments')}>View All</button>
                </div>
                <AppointmentTable appointments={recentAppointments} />
            </section>
        </div>
    );
};

export default ReceptionDashboard;
