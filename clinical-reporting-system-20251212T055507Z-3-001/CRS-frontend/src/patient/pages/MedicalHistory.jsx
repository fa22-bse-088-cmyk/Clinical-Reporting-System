import React, { useEffect, useState } from 'react';
import MedicalTimeline from '../components/MedicalTimeline';
import { fetchMyHistory } from '../../services/patientApi';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../styles/MedicalHistory.css';

const MedicalHistory = () => {
    const { patientUser } = usePatientAuth();
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if (patientUser?.patientProfileId) {
            fetchMyHistory(patientUser.patientProfileId).then(setHistory);
        }
    }, [patientUser]);

    return (
        <div className="medical-history-page">
            <header className="page-header">
                <h1>Medical History</h1>
                <p>Timeline of your visits and treatments.</p>
            </header>
            <MedicalTimeline history={history} />
        </div>
    );
};

export default MedicalHistory;
