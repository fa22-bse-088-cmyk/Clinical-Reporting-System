import React, { useEffect, useState } from 'react';
import AppointmentList from '../components/AppointmentList';
import { fetchMyAppointments } from '../../services/patientApi';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../styles/MyAppointments.css';

const MyAppointments = () => {
    const { patientUser } = usePatientAuth();
    const [appointments, setAppointments] = useState([]);
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        if (patientUser?.patientProfileId) {
            fetchMyAppointments(patientUser.patientProfileId).then(setAppointments);
        }
    }, [patientUser]);

    const filtered = filter === 'All' ? appointments : appointments.filter(a => a.status === filter);

    return (
        <div className="my-appointments-page">
            <div className="page-header">
                <h1>My Appointments</h1>
                <button className="btn btn-primary" onClick={() => alert('Call reception to book: 555-0123')}>Book New</button>
            </div>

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

            <AppointmentList appointments={filtered} />
        </div>
    );
};

export default MyAppointments;
