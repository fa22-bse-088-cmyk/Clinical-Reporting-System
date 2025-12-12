import React, { useState } from 'react';
import '../styles/PrescriptionForm.css';

const PrescriptionForm = ({ patientId, onSubmit }) => {
    const [formData, setFormData] = useState({
        diagnosis: '',
        symptoms: '',
        medicines: '',
        advice: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ ...formData, patientId });
    };

    return (
        <form className="prescription-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Diagnosis</label>
                <input
                    className="form-control"
                    value={formData.diagnosis}
                    onChange={e => setFormData({ ...formData, diagnosis: e.target.value })}
                    required
                />
            </div>
            <div className="form-group">
                <label>Symptoms</label>
                <textarea
                    className="form-control"
                    value={formData.symptoms}
                    onChange={e => setFormData({ ...formData, symptoms: e.target.value })}
                />
            </div>
            <div className="form-group">
                <label>Medicines (Name - Dosage - Duration)</label>
                <textarea
                    className="form-control"
                    value={formData.medicines}
                    onChange={e => setFormData({ ...formData, medicines: e.target.value })}
                    required
                    rows={5}
                />
            </div>
            <div className="form-group">
                <label>Advice / Notes</label>
                <textarea
                    className="form-control"
                    value={formData.advice}
                    onChange={e => setFormData({ ...formData, advice: e.target.value })}
                />
            </div>
            <button className="btn btn-primary btn-lg">Save & Issue Prescription</button>
        </form>
    );
};

export default PrescriptionForm;
