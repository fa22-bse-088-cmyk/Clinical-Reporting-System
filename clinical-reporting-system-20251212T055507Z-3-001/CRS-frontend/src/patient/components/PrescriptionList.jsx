import React from 'react';
import PrescriptionCard from './PrescriptionCard';
import '../styles/PrescriptionList.css';

const PrescriptionList = ({ prescriptions }) => {
    return (
        <div className="rx-list">
            {prescriptions.map(p => (
                <PrescriptionCard key={p._id || p.id} prescription={p} />
            ))}
            {prescriptions.length === 0 && <p className="no-data">No prescriptions found.</p>}
        </div>
    );
};

export default PrescriptionList;
