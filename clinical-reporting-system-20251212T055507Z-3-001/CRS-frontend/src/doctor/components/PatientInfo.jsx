import React from 'react';
import '../styles/PatientInfo.css';

const PatientInfo = ({ patient }) => {
    if (!patient) return null;

    return (
        <div className="patient-info-card">
            <div className="avatar-placeholder">
                {patient.name.charAt(0)}
            </div>
            <div className="info-grid">
                <div className="info-item">
                    <label>Name</label>
                    <span>{patient.name}</span>
                </div>
                <div className="info-item">
                    <label>Age/Gender</label>
                    <span>{patient.age} / {patient.gender}</span>
                </div>
                <div className="info-item">
                    <label>Blood Group</label>
                    <span>{patient.bloodGroup || 'N/A'}</span>
                </div>
                <div className="info-item">
                    <label>Contact</label>
                    <span>{patient.contact}</span>
                </div>
            </div>
        </div>
    );
};

export default PatientInfo;
