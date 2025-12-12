import React from 'react';
import '../styles/PrescriptionCard.css';

const PrescriptionCard = ({ prescription }) => {
    return (
        <div className="rx-card">
            <div className="rx-header">
                <h4>Dr. {prescription.doctorId?.name || 'Doctor'}</h4>
                <span className="date">{new Date(prescription.createdAt || prescription.date).toLocaleDateString()}</span>
            </div>
            <div className="rx-content">
                <p><strong>Instructions:</strong> {prescription.instructions || 'N/A'}</p>
                <p><strong>Meds:</strong> {(prescription.medications || []).map(m => m.name).join(', ') || 'N/A'}</p>
            </div>
            <div className="rx-actions">
                <button className="btn btn-sm btn-outline-primary">Download PDF</button>
            </div>
        </div>
    );
};

export default PrescriptionCard;
