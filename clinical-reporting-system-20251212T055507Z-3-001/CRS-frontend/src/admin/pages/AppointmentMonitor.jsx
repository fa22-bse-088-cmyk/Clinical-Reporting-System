import React, { useState, useEffect } from 'react';
import AppointmentTable from '../components/AppointmentTable';
import { listAppointments } from '../../services/appointmentApi';
import '../styles/AppointmentMonitor.css';

const AppointmentMonitor = () => {
    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        const load = async () => {
            const data = await listAppointments();
            const enriched = data.map(app => ({
                ...app,
                doctorName: app.doctor?.name || app.doctorId?.name || 'Unknown',
                patientName: app.patient?.name || app.patientId?.name || 'Unknown',
            }));
            setAppointments(enriched);
        };
        load();
    }, []);

    return (
        <div className="appointment-monitor-page">
            <div className="header-actions">
                <h1>Appointment Monitor</h1>
                <div className="status-legend">
                    <span className="legend-item"><span className="dot confirmed"></span> Confirmed</span>
                    <span className="legend-item"><span className="dot pending"></span> Pending</span>
                </div>
            </div>

            <AppointmentTable appointments={appointments} />
        </div>
    );
};

export default AppointmentMonitor;
