import React, { useState } from 'react';
import '../styles/LabRequestForm.css';

const LabRequestForm = ({ patientId, onSubmit }) => {
    const [testType, setTestType] = useState('Blood Test');
    const [notes, setNotes] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ patientId, testType, notes });
    };

    return (
        <form className="lab-request-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Test Type</label>
                <select className="form-control" value={testType} onChange={e => setTestType(e.target.value)}>
                    <option>Blood Test</option>
                    <option>X-Ray</option>
                    <option>MRI</option>
                    <option>Urine Analysis</option>
                    <option>CT Scan</option>
                </select>
            </div>
            <div className="form-group">
                <label>Clinical Notes</label>
                <textarea
                    className="form-control"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={4}
                    placeholder="Any specific instructions for lab staff..."
                />
            </div>
            <button className="btn btn-primary w-full">Send Request</button>
        </form>
    );
};

export default LabRequestForm;
