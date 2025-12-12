import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import LabRequestForm from '../components/LabRequestForm';
import '../styles/LabRequestPage.css';

const LabRequestPage = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const patientId = state?.patientId;

    if (!patientId) {
        return <div className="p-4">Please select a patient first. <button className="btn btn-link" onClick={() => navigate('/doctor/appointments')}>Go back</button></div>;
    }

    const handleSubmit = (data) => {
        console.log("Lab request sent", data);
        alert("Lab test requested!");
        navigate(`/doctor/patients/${patientId}`);
    };

    return (
        <div className="lab-request-page">
            <header className="page-header">
                <h1>Request Lab Test</h1>
                <p>Patient ID: #{patientId}</p>
            </header>
            <LabRequestForm patientId={patientId} onSubmit={handleSubmit} />
        </div>
    );
};

export default LabRequestPage;
