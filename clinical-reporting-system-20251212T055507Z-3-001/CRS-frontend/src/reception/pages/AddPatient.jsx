import React from 'react';
import PatientForm from '../components/PatientForm';
import { registerPatient } from '../../services/receptionApi';
import { useNavigate } from 'react-router-dom';
import '../styles/AddPatient.css';

const AddPatient = () => {
    const navigate = useNavigate();

    const handleRegister = async (data) => {
        await registerPatient(data);
        alert('Patient registered successfully!');
        navigate('/reception/patients');
    };

    return (
        <div className="add-patient-page">
            <h1>Register New Patient</h1>
            <PatientForm onSubmit={handleRegister} />
        </div>
    );
};

export default AddPatient;
