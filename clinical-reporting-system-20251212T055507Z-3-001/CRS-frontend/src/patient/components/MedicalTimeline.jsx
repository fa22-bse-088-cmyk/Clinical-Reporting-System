import React from 'react';
import '../styles/MedicalTimeline.css';

const MedicalTimeline = ({ history }) => {
    return (
        <div className="medical-timeline-container">
            {history.map((item, index) => (
                <div key={index} className="timeline-entry">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                        <span className="timeline-date">{item.date}</span>
                        <h4 className="timeline-title">{item.diagnosis}</h4>
                        <p className="timeline-desc">Consulted: {item.doctor}</p>
                        <span className="timeline-tag">{item.type}</span>
                    </div>
                </div>
            ))}
            {history.length === 0 && <p>No medical history available.</p>}
        </div>
    );
};

export default MedicalTimeline;
