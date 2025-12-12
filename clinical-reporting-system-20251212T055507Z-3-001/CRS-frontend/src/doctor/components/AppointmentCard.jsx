import React from 'react';
import '../styles/AppointmentCard.css';

const AppointmentCard = ({ appointment, onAction }) => {
    return (
        <div className="appointment-card">
            <div className="time-slot">
                <span className="time">{appointment.time}</span>
                <span className={`status ${appointment.status.toLowerCase()}`}>{appointment.status}</span>
            </div>
            <div className="patient-details">
                <h4>{appointment.patientName}</h4>
                <p className="reason">{appointment.reason || 'General Checkup'}</p>
            </div>
            <div className="actions">
                {appointment.status === 'Pending' && (
                    <>
                        <button className="btn btn-sm btn-success" onClick={() => onAction(appointment.id, 'Confirmed')}>Accept</button>
                        <button className="btn btn-sm btn-danger" onClick={() => onAction(appointment.id, 'Cancelled')}>Decline</button>
                    </>
                )}
                {appointment.status === 'Confirmed' && (
                    <button className="btn btn-sm btn-primary" onClick={() => onAction(appointment.id, 'Completed')}>Mark Done</button>
                )}
                <button className="btn btn-sm btn-secondary" onClick={() => onAction(appointment.id, 'ViewFile')}>View File</button>
            </div>
        </div>
    );
};

export default AppointmentCard;
