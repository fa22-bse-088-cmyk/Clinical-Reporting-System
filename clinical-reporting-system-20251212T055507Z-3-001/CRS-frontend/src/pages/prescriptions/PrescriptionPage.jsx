import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { fetchPatients } from '../../services/patientApi';
import { createPrescription, fetchByDoctor } from '../../services/prescriptionApi';
import './PrescriptionPage.css';

const PrescriptionPage = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState('');
    const [medication, setMedication] = useState('');
    const [instructions, setInstructions] = useState('');
    const [message, setMessage] = useState('');
    const [list, setList] = useState([]);

    useEffect(() => {
        fetchPatients().then(setPatients);
        if (user?.doctorProfileId) {
            fetchByDoctor(user.doctorProfileId).then(setList);
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatient || !medication || !user?.doctorProfileId) return;

        const payload = {
            patientId: selectedPatient,
            doctorId: user.doctorProfileId,
            medications: [{ name: medication }],
            instructions
        };
        await createPrescription(payload);
        setMessage('Prescription sent successfully!');
        setMedication('');
        setInstructions('');
        setSelectedPatient('');
        if (user?.doctorProfileId) {
            const refreshed = await fetchByDoctor(user.doctorProfileId);
            setList(refreshed);
        }
    };

    return (
        <div className="prescription-page">
            <h2 className="text-2xl mb-4">Write Prescription</h2>

            <div className="bg-white shadow rounded p-6 max-w-2xl">
                {message && <div className="p-2 mb-4 bg-green-100 text-green-700 rounded">{message}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Patient</label>
                        <select
                            className="form-control"
                            value={selectedPatient}
                            onChange={(e) => setSelectedPatient(e.target.value)}
                            required
                        >
                            <option value="">-- Select Patient --</option>
                            {patients.map(p => (
                                <option key={p.id} value={p.id}>{p.name} (ID: {p.id})</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Medication(s)</label>
                        <textarea
                            className="form-control"
                            rows="3"
                            placeholder="E.g., Paracetamol 500mg, Amoxicillin..."
                            value={medication}
                            onChange={(e) => setMedication(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Instructions</label>
                        <textarea
                            className="form-control"
                            rows="3"
                            placeholder="E.g., Take twice daily after meals..."
                            value={instructions}
                            onChange={(e) => setInstructions(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary">Create Prescription</button>
                </form>
            </div>

            <div className="bg-white shadow rounded p-6 mt-6">
                <h3 className="text-xl mb-3">My Prescriptions</h3>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Patient</th>
                            <th>Created</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.map(item => (
                            <tr key={item._id}>
                                <td>{item.patientId?.name || 'Patient'}</td>
                                <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                                <td>{item.instructions || '-'}</td>
                            </tr>
                        ))}
                        {list.length === 0 && (
                            <tr><td colSpan="3" className="text-center p-4">No prescriptions yet.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PrescriptionPage;
