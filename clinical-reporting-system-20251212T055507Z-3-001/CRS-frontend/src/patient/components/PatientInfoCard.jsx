import React from 'react';
import '../styles/PatientInfoCard.css';

const PatientInfoCard = ({ patient }) => {
    if (!patient) return null;

    return (
        <div className="patient-profile-card">
            <div className="avatar">
                {patient.name.charAt(0)}
            </div>
            <div className="profile-info">
                <h2>{patient.name}</h2>
                <p className="email">{patient.email}</p>
                <div className="meta">
                    <span>{patient.age} Years</span>
                    <span>{patient.gender}</span>
                    <span>{patient.bloodGroup || 'O+'}</span>
                </div>
            </div>
        </div>
    );
};

export default PatientInfoCard;
