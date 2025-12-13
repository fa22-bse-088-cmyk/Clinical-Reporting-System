import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMedicalHistory } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';
import '../../patient/styles/PatientHistory.css';

const PatientHistory = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            try {
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    // We already have the profile data mostly, but let's confirm
                    setProfile(myProfile);
                }
            } catch (error) {
                console.error("Failed to load history", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    if (loading) return <div className="p-6">Loading...</div>;
    if (!profile) return <div className="p-6">Profile not found.</div>;

    return (
        <div className="history-container">
            <div className="history-wrapper">
                {/* Header Card */}
                <div className="card header-card">
                    <div className="header-profile">
                        <div className="avatar-circle">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-info">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <h2 className="user-name">{user.name}</h2>
                                <span className="status-badge">Active Patient</span>
                            </div>
                            <p className="user-email">{user.email}</p>
                        </div>
                    </div>
                </div>

                <div className="history-grid">
                    {/* Personal Details Card */}
                    <div className="card">
                        <h3 className="section-title">Personal Details</h3>
                        <div className="details-list">
                            <div className="detail-item">
                                <span className="label">Date of Birth</span>
                                <span className="value">{profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="label">Gender</span>
                                <span className="value" style={{ textTransform: 'capitalize' }}>{profile.gender || 'N/A'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="label">Blood Group</span>
                                <span className="value">{profile.bloodGroup || 'N/A'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="label">Contact</span>
                                <span className="value">{user.contact || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Medical Profile Card */}
                    <div className="card">
                        <h3 className="section-title">Medical Profile</h3>
                        <div className="medical-box">
                            <h4 className="medical-label">Known Conditions / History</h4>
                            <p className="medical-text">
                                {profile.medicalHistory || "No significant medical history recorded."}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Visit History Card */}
                <div className="card">
                    <h3 className="section-title">Visit History</h3>
                    <div className="empty-state">
                        No past visits recorded.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientHistory;
