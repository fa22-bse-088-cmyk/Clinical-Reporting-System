import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMedicalHistory, fetchMyAppointments, fetchMyLabReports } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';
import '../../patient/styles/PatientHistory.css';

const PatientHistory = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            try {
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    setProfile(myProfile);
                    try {
                        const [appts, rpts] = await Promise.all([
                            fetchMyAppointments(myProfile._id),
                            fetchMyLabReports(myProfile._id)
                        ]);
                        setAppointments(appts || []);
                        setReports(rpts || []);
                    } catch (err) {
                        console.error("Failed to load data", err);
                    }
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

                        {reports.length > 0 && (
                            <div className="medical-box" style={{ marginTop: '16px', borderTop: '1px dashed #e2e8f0', paddingTop: '16px' }}>
                                <h4 className="medical-label">Recent Lab Findings</h4>
                                <ul style={{ listStyle: 'none', padding: 0, marginTop: '8px' }}>
                                    {reports.slice(0, 5).map(report => (
                                        <li key={report._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                                            <span style={{ color: '#334155', fontWeight: '500' }}>{report.testName}</span>
                                            <span style={{ color: '#64748b' }}>
                                                {report.status === 'completed' && report.results?.some(r => r.isAbnormal) ?
                                                    <span style={{ color: '#ef4444' }}>Abnormal Flags ⚠️</span> :
                                                    <span style={{ color: '#10b981' }}>Normal ✅</span>
                                                }
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>

                {/* Visit History Card */}
                {/* Visit History Card */}
                <div className="card">
                    <h3 className="section-title">Visit History</h3>
                    {appointments.length === 0 ? (
                        <div className="empty-state">No past visits recorded.</div>
                    ) : (
                        <div className="visit-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {appointments.map(appt => (
                                <div key={appt._id} className="visit-item" style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#f8fafc' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <span style={{ fontWeight: '600', color: '#334155' }}>
                                            {new Date(appt.appointmentDate).toLocaleDateString()}
                                        </span>
                                        <span className={`status-badge ${appt.status || 'scheduled'}`} style={{ fontSize: '11px', textTransform: 'uppercase' }}>
                                            {appt.status || 'Scheduled'}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                                        Dr. {appt.doctorId?.userId?.name || appt.doctorId?.name || 'Unknown'}
                                    </div>
                                    {appt.reason && (
                                        <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                                            Reason: {appt.reason}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientHistory;
