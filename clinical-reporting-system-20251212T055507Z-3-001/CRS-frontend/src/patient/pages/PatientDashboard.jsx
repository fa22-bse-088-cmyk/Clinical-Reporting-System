import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardStats from '../components/DashboardStats';
import AppointmentList from '../components/AppointmentList';
import ReportList from '../components/ReportList';
import { fetchPatientStats, fetchMyAppointments, fetchMyReports } from '../../services/patientApi';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../styles/PatientDashboard.css';

const PatientDashboard = () => {
    const { patientUser } = usePatientAuth();
    const [stats, setStats] = useState(null);
    const [recentAppts, setRecentAppts] = useState([]);
    const [recentReports, setRecentReports] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const profileId = patientUser?.patientProfileId;
        if (profileId) {
            fetchPatientStats(profileId).then(setStats);
            fetchMyAppointments(profileId).then(data => setRecentAppts(data.slice(0, 3)));
            fetchMyReports(profileId).then(data => setRecentReports(data.slice(0, 3)));
        }
    }, [patientUser]);

    return (
        <div className="patient-dashboard">
            <header className="dashboard-header">
                <h1>Hello, {patientUser?.name}</h1>
                <p>Welcome to your personal health portal.</p>
            </header>

            <DashboardStats stats={stats} />

            <div className="dashboard-grid">
                <section className="dashboard-section">
                    <div className="section-head">
                        <h2>Upcoming Appointments</h2>
                        <button className="btn btn-link" onClick={() => navigate('/patient/appointments')}>View All</button>
                    </div>
                    <AppointmentList appointments={recentAppts} />
                </section>

                <section className="dashboard-section">
                    <div className="section-head">
                        <h2>Recent Lab Reports</h2>
                        <button className="btn btn-link" onClick={() => navigate('/patient/reports')}>View All</button>
                    </div>
                    <ReportList reports={recentReports} />
                </section>
            </div>
        </div>
    );
};

export default PatientDashboard;
