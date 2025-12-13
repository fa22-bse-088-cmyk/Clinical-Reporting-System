import React, { useState, useEffect } from 'react';
import { fetchPatients, fetchDoctorAppointments, fetchDoctors } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';

import '../../doctor/styles/DoctorPatients.css';

const DoctorPatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            loadData();
        }
    }, [user]);

    const loadData = async () => {
        try {
            setLoading(true);

            // 1. Get Doctor Profile ID
            const doctors = await fetchDoctors();
            const myProfile = doctors.find(d => {
                if (!d.userId) return false;
                const userIdToMatch = d.userId._id || d.userId;
                const currentUserId = user._id || user.id;
                return userIdToMatch === currentUserId || userIdToMatch?.toString() === currentUserId?.toString();
            });

            if (!myProfile) {
                setPatients([]); // No profile found
                return;
            }

            // 2. Fetch Appointments & All Patients in parallel
            const [appointments, allPatients] = await Promise.all([
                fetchDoctorAppointments(myProfile._id),
                fetchPatients()
            ]);

            // 3. Extract unique Patient IDs from appointments
            // Appointments normalized logic uses patientId
            const myPatientIds = new Set(appointments.map(appt => appt.patientId));

            // 4. Filter Patients List - exclude deleted patients (userId is null)
            const myPatients = allPatients.filter(p =>
                myPatientIds.has(p._id) && p.userId !== null && p.userId !== undefined
            );

            setPatients(myPatients);
        } catch (error) {
            console.error("Failed to load patients", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPatients = patients.filter(p =>
        p.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.userId?.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="doctor-patients-page">
            <div className="patients-header">
                <h1 className="patients-title">My Patients</h1>
                <div className="search-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search patients by name or email..."
                        className="search-input"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="patients-grid">
                {loading ? <div className="empty-state">Loading patients...</div> : (
                    filteredPatients.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">👥</span>
                            <p className="text-xl font-medium">No patients found</p>
                            <p className="text-sm mt-2">Only patients who have appointments with you will appear here.</p>
                        </div>
                    ) : (
                        filteredPatients.map(patient => (
                            <div key={patient._id} className="patient-card">
                                <div className="card-header">
                                    <div className="patient-avatar">
                                        {patient.userId?.name?.charAt(0) || 'P'}
                                    </div>
                                    <div className="patient-info">
                                        <h3>{patient.userId?.name}</h3>
                                        <p className="patient-email">{patient.userId?.email}</p>
                                    </div>
                                </div>
                                <div className="card-details">
                                    <div className="detail-row">
                                        <span className="label">Gender</span>
                                        <span className="value">{patient.gender || '-'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="label">Blood Group</span>
                                        <span className="value">{patient.bloodGroup || '-'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="label">Date of Birth</span>
                                        <span className="value">{patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '-'}</span>
                                    </div>
                                </div>
                                <div className="medical-history">
                                    <p className="history-label">Medical History</p>
                                    <p className="history-text">{patient.medicalHistory || 'No significant history recorded.'}</p>
                                </div>
                            </div>
                        ))
                    )
                )}
            </div>
        </div>
    );
};

export default DoctorPatients;
