import React from 'react';
import PatientInfoCard from '../components/PatientInfoCard';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../styles/PatientProfile.css';

const PatientProfile = () => {
    const { patientUser } = usePatientAuth();

    return (
        <div className="patient-profile-page">
            <header className="page-header">
                <h1>My Profile</h1>
            </header>
            <div className="profile-wrapper">
                <PatientInfoCard patient={patientUser} />
                <div className="profile-actions">
                    <button className="btn btn-secondary">Edit Details</button>
                    <button className="btn btn-outline-danger">Change Password</button>
                </div>
            </div>
        </div>
    );
};

export default PatientProfile;
