import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { fetchPatientProfile, fetchMyHistory, fetchMyAppointments } from '../../services/patientApi';
import './PatientProfilePage.css';

const PatientProfilePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [patient, setPatient] = useState(null);
    const [history, setHistory] = useState([]);
    const [upcoming, setUpcoming] = useState([]);

    useEffect(() => {
        let targetId = id;
        if (!targetId && user?.role === 'patient' && user?.patientProfileId) {
            targetId = user.patientProfileId;
        }

        if (targetId) {
            fetchPatientProfile(targetId).then(setPatient);
            fetchMyHistory(targetId).then(setHistory);
            fetchMyAppointments(targetId).then(data => {
                setUpcoming(data.filter(a => new Date(a.date) >= new Date()));
            });
        }
    }, [id, user]);

    if (!patient) return <div>Loading...</div>;

    return (
        <div className="patient-profile-page">
            <button className="btn btn-secondary mb-4" onClick={() => navigate(-1)}>
                &larr; Back to List
            </button>

            <div className="profile-header bg-white shadow rounded p-4 mb-4">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl">{patient.name}</h1>
                        <p className="text-gray">Patient ID: #{patient._id || patient.id}</p>
                    </div>
                    <button className="btn btn-primary">Edit Profile</button>
                    {user?.role === 'doctor' && (
                        <button
                            className="btn btn-primary"
                            style={{ marginLeft: '1rem' }}
                            onClick={() => navigate('/doctor/prescriptions')}
                        >
                            Write Prescription
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-4 gap-4 mt-4">
                    <div>
                        <span className="label">Age:</span>
                        <span className="value">{patient.age || 'N/A'}</span>
                    </div>
                    <div>
                        <span className="label">Gender:</span>
                        <span className="value">{patient.gender || 'N/A'}</span>
                    </div>
                    <div>
                        <span className="label">Contact:</span>
                        <span className="value">{patient.userId?.contact?.phone || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white shadow rounded p-4">
                    <h3 className="text-xl mb-4">Medical History</h3>
                    {history.length > 0 ? (
                        <ul className="history-list">
                            {history.map(item => (
                                <li key={item.id} className="history-item">
                                    <div className="date">{item.date}</div>
                                    <div className="diagnosis"><strong>Diagnosis:</strong> {item.diagnosis}</div>
                                    <div className="prescription"><strong>Rx:</strong> {item.prescription}</div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray">No medical history recorded.</p>
                    )}
                </div>

                <div className="bg-white shadow rounded p-4">
                    <h3 className="text-xl mb-4">Upcoming Appointments</h3>
                    {upcoming.length === 0 && <p className="text-gray">No upcoming appointments.</p>}
                    {upcoming.length > 0 && (
                        <ul className="history-list">
                            {upcoming.map(item => (
                                <li key={item.id} className="history-item">
                                    <div className="date">{new Date(item.date).toLocaleString()}</div>
                                    <div className="diagnosis"><strong>With:</strong> {item.doctor}</div>
                                    <div className="prescription"><strong>Reason:</strong> {item.reason || 'Visit'}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientProfilePage;
