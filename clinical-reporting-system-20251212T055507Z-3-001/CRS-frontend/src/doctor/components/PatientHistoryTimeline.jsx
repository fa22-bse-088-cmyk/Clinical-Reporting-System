import React from 'react';
import '../styles/PatientHistoryTimeline.css';

const PatientHistoryTimeline = ({ visits }) => {
    return (
        <div className="history-timeline">
            <h3>Visit History</h3>
            <div className="timeline">
                {visits.map((visit, index) => (
                    <div key={index} className="timeline-item">
                        <div className="timeline-dot"></div>
                        <div className="timeline-content">
                            <span className="date">{visit.date}</span>
                            <h4 className="diagnosis">{visit.diagnosis}</h4>
                            <p className="prescription">Rx: {visit.prescription}</p>
                        </div>
                    </div>
                ))}
                {visits.length === 0 && <p>No previous visits recorded.</p>}
            </div>
        </div>
    );
};

export default PatientHistoryTimeline;
