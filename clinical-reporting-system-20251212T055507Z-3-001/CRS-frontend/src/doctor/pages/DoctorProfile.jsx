import React from 'react';
import { useDoctorAuth } from '../../auth/DoctorAuthContext';
import '../styles/DoctorProfile.css';

const DoctorProfile = () => {
    const { doctorUser } = useDoctorAuth();

    return (
        <div className="doctor-profile-page">
            <div className="profile-card">
                <h1>My Profile</h1>
                <div className="profile-details">
                    <div className="group">
                        <label>Name</label>
                        <p>{doctorUser?.name}</p>
                    </div>
                    <div className="group">
                        <label>Email</label>
                        <p>{doctorUser?.email}</p>
                    </div>
                    <div className="group">
                        <label>Specialization</label>
                        <p>{doctorUser?.specialization}</p>
                    </div>
                </div>
                <button className="btn btn-secondary mt-4">Edit Details</button>
            </div>
        </div>
    );
};

export default DoctorProfile;
