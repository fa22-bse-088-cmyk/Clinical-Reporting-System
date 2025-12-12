import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardStats from '../components/DashboardStats';
import AppointmentCard from '../components/AppointmentCard';
import { fetchDoctorAppointments, updateAppointmentStatus } from '../../services/doctorApi';
import { useDoctorAuth } from '../../auth/DoctorAuthContext';
import '../styles/DoctorDashboard.css';

const DoctorDashboard = () => {
    const { doctorUser } = useDoctorAuth();
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({ pending: 0, completed: 0, cancelled: 0, totalPatients: 0 });
    const navigate = useNavigate();

    useEffect(() => {
        if (doctorUser) {
            loadData();
        }
    }, [doctorUser]);

    const loadData = async () => {
        const doctorId = doctorUser.doctorProfileId || doctorUser.id;
        const data = await fetchDoctorAppointments(doctorId);
        setAppointments(data);
        calculateStats(data);
    };

    const calculateStats = (data) => {
        const pending = data.filter(a => a.status === 'Pending').length;
        const completed = data.filter(a => a.status === 'Completed').length;
        const cancelled = data.filter(a => a.status === 'Cancelled').length;
        // Unique patients
        const uniquePatients = new Set(data.map(a => a.patientId)).size;
        setStats({ pending, completed, cancelled, totalPatients: uniquePatients });
    };

    const handleAction = async (id, action) => {
        if (action === 'ViewFile') {
            // Find appointment to get patient ID
            const appt = appointments.find(a => a.id === id);
            if (appt) navigate(`/doctor/patients/${appt.patientId}`);
            return;
        }

        const updatedAppt = await updateAppointmentStatus(id, action);
        const updated = appointments.map(a => a.id === id ? updatedAppt : a);
        setAppointments(updated);
        calculateStats(updated);
    };

    return (
        <div className="doctor-dashboard">
            <header className="dashboard-header">
                <h1>Welcome, {doctorUser?.name}</h1>
                <p className="date">{new Date().toLocaleDateString()}</p>
            </header>

            <DashboardStats stats={stats} />

            <section className="todays-appointments">
                <div className="section-header">
                    <h2>Today's Schedule</h2>
                    <button className="btn btn-link" onClick={() => navigate('/doctor/appointments')}>View All</button>
                </div>

                {appointments.slice(0, 5).map(app => (
                    <AppointmentCard key={app.id} appointment={app} onAction={handleAction} />
                ))}
                {appointments.length === 0 && <p className="no-data">No appointments for today.</p>}
            </section>
        </div>
    );
};

export default DoctorDashboard;
