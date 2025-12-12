import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PrescriptionForm from '../components/PrescriptionForm';
import '../styles/PrescriptionPage.css';

const PrescriptionPage = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const patientId = state?.patientId;

    if (!patientId) {
        return <div className="p-4">Please select a patient first. <button className="btn btn-link" onClick={() => navigate('/doctor/appointments')}>Go back</button></div>;
    }

    const handleSubmit = (data) => {
        // Mock save API
        console.log("Saving prescription", data);
        alert("Prescription issued successfully!");
        navigate(`/doctor/patients/${patientId}`);
    };

    return (
        <div className="prescription-page">
            <header className="page-header">
                <h1>Write Prescription</h1>
                <p>Patient ID: #{patientId}</p>
            </header>
            <PrescriptionForm patientId={patientId} onSubmit={handleSubmit} />
        </div>
    );
};

export default PrescriptionPage;
