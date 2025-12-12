import React, { useEffect, useState } from 'react';
import AppointmentTable from '../components/AppointmentTable';
import { fetchAppointments } from '../../services/receptionApi';
import '../styles/AppointmentList.css';

const AppointmentList = () => {
    const [appointments, setAppointments] = useState([]);
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        fetchAppointments().then(setAppointments);
    }, []);

    const filtered = filter === 'All' ? appointments : appointments.filter(a => a.status === filter);

    return (
        <div className="appointment-list-page">
            <h1>All Appointments</h1>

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

            <AppointmentTable appointments={filtered} />
        </div>
    );
};

export default AppointmentList;
