import React from 'react';
import { useReceptionAuth } from '../../auth/ReceptionAuthContext';
import '../styles/ReceptionProfile.css';

const ReceptionProfile = () => {
    const { receptionUser } = useReceptionAuth();

    return (
        <div className="reception-profile-page">
            <div className="profile-card">
                <h1>My Profile</h1>
                <div className="profile-details">
                    <p><strong>Name:</strong> {receptionUser?.name}</p>
                    <p><strong>Email:</strong> {receptionUser?.email}</p>
                    <p><strong>Role:</strong> Receptionist</p>
                </div>
                <button className="btn btn-secondary mt-4">Change Password</button>
            </div>
        </div>
    );
};

export default ReceptionProfile;
