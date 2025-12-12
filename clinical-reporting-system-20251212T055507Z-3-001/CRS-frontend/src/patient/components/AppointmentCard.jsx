import React from 'react';
import '../styles/AppointmentCard.css';

const AppointmentCard = ({ appointment }) => {
    return (
        <div className="appt-card">
            <div className="date-box">
                <span className="day">{new Date(appointment.date).getDate()}</span>
                <span className="month">{new Date(appointment.date).toLocaleString('default', { month: 'short' })}</span>
            </div>
            <div className="details">
                <h4>Dr. {appointment.doctorName || 'Doctor'}</h4>
                <p className="time">{appointment.time}</p>
                <p className="reason">{appointment.reason || 'Regular Checkup'}</p>
            </div>
            <div className="status-col">
                <span className={`status-badge status-${appointment.status.toLowerCase()}`}>
                    {appointment.status}
                </span>
            </div>
        </div>
    );
};

export default AppointmentCard;
