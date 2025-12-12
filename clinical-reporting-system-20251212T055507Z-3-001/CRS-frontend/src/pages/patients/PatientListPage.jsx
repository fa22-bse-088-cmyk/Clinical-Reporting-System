import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchPatients } from '../../services/patientApi';
import './PatientListPage.css';

const PatientListPage = () => {
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const location = useLocation();

    // Determine current role base path (e.g., /doctor or /receptionist)
    const basePath = location.pathname.split('/patients')[0];

    useEffect(() => {
        fetchPatients().then(setPatients);
    }, []);

    const filteredPatients = patients.filter(patient =>
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.id.toString().includes(searchTerm)
    );

    return (
        <div className="patient-list-page">
            <div className="page-header">
                <h2 className="text-2xl">Patient Management</h2>
                <div className="actions">
                    <input
                        type="text"
                        placeholder="Search patients..."
                        className="form-control search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button className="btn btn-primary">
                        + Add New Patient
                    </button>
                </div>
            </div>

            <div className="table-container shadow rounded bg-white mt-4">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>Contact</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPatients.length > 0 ? (
                            filteredPatients.map((patient) => (
                                <tr key={patient.id}>
                                    <td>#{patient.id}</td>
                                    <td>{patient.name}</td>
                                    <td>{patient.age || '-'}</td>
                                    <td>{patient.gender || '-'}</td>
                                    <td>{patient.contact}</td>
                                    <td>
                                        <Link
                                            to={`${basePath}/patients/${patient.id}`}
                                            className="btn btn-sm btn-secondary"
                                        >
                                            View Profile
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center p-4">No patients found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PatientListPage;
