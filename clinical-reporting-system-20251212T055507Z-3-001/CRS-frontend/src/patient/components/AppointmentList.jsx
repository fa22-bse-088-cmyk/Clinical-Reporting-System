import React from 'react';
import AppointmentCard from './AppointmentCard';
import '../styles/AppointmentList.css';

const AppointmentList = ({ appointments }) => {
    return (
        <div className="appt-list">
            {appointments.map(app => (
                <AppointmentCard key={app.id} appointment={app} />
            ))}
            {appointments.length === 0 && <p className="no-data">No appointments found.</p>}
        </div>
    );
};

export default AppointmentList;
