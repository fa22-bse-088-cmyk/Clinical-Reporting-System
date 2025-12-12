import React from 'react';
import '../styles/PatientTable.css';

const PatientTable = ({ patients, onSelect }) => {
    return (
        <div className="patient-table-wrapper">
            <table className="patient-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Age/Gender</th>
                        <th>Contact</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {patients.map(p => (
                        <tr key={p.id}>
                            <td>#{p.id}</td>
                            <td>{p.name}</td>
                            <td>{p.age} / {p.gender}</td>
                            <td>{p.contact}</td>
                            <td>
                                <button className="btn btn-sm btn-secondary" onClick={() => onSelect(p)}>View/Edit</button>
                            </td>
                        </tr>
                    ))}
                    {patients.length === 0 && <tr><td colSpan="5" className="text-center">No patients found.</td></tr>}
                </tbody>
            </table>
        </div>
    );
};

export default PatientTable;
