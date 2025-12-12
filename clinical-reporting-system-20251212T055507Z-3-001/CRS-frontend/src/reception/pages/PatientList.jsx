import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PatientTable from '../components/PatientTable';
import { fetchPatients } from '../../services/receptionApi';
import '../styles/PatientList.css';

const PatientList = () => {
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        loadPatients();
    }, [search]);

    const loadPatients = async () => {
        const data = await fetchPatients(search);
        setPatients(data);
    };

    const handleSelectPatient = (patient) => {
        // In a real app, go to detail page or open modal
        alert(`Selected patient: ${patient.name}`);
    };

    return (
        <div className="patient-list-page">
            <div className="page-header">
                <h1>Patient Directory</h1>
                <button className="btn btn-primary" onClick={() => navigate('/reception/patients/add')}>+ Add New Patient</button>
            </div>

            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search by name or contact number..."
                    className="form-control"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <PatientTable patients={patients} onSelect={handleSelectPatient} />
        </div>
    );
};

export default PatientList;
