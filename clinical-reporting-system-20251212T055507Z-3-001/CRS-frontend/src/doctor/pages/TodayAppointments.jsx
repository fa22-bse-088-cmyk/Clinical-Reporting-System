import React, { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import { fetchDoctorAppointments, updateAppointmentStatus } from '../../services/doctorApi';
import { useDoctorAuth } from '../../auth/DoctorAuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/TodayAppointments.css';

const TodayAppointments = () => {
    const { doctorUser } = useDoctorAuth();
    const [appointments, setAppointments] = useState([]);
    const [filter, setFilter] = useState('All');
    const navigate = useNavigate();

    useEffect(() => {
        if (doctorUser) loadData();
    }, [doctorUser]);

    const loadData = async () => {
        const data = await fetchDoctorAppointments(doctorUser.id);
        setAppointments(data);
    };

    const handleAction = async (id, action) => {
        if (action === 'ViewFile') {
            const appt = appointments.find(a => a.id === id);
            if (appt) navigate(`/doctor/patients/${appt.patientId}`);
            return;
        }
        await updateAppointmentStatus(id, action);
        setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: action } : a));
    };

    const filtered = filter === 'All' ? appointments : appointments.filter(a => a.status === filter);

    return (
        <div className="today-appointments-page">
            <h1>Manage Appointments</h1>

            <div className="filters">
                {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map(status => (
                    <button
                        key={status}
                        className={`filter-chip ${filter === status ? 'active' : ''}`}
                        onClick={() => setFilter(status)}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="appointment-list">
                {filtered.map(app => (
                    <AppointmentCard key={app.id} appointment={app} onAction={handleAction} />
                ))}
                {filtered.length === 0 && <p className="no-data">No appointments found.</p>}
            </div>
        </div>
    );
};

export default TodayAppointments;
