import React from 'react';
import '../styles/ReportCard.css';

const ReportCard = ({ report }) => {
    return (
        <div className="report-card">
            <div className="report-icon">
                📄
            </div>
            <div className="report-info">
                <h4>{report.testName}</h4>
                <span className="date">{report.date}</span>
            </div>
            <div className="report-status">
                <span className={`status-badge status-${report.status.toLowerCase()}`}>
                    {report.status}
                </span>
            </div>
            <div className="report-action">
                {report.status === 'Completed' ? (
                    <button className="btn btn-sm btn-outline-primary">View Report</button>
                ) : (
                    <span className="text-muted">Unavailable</span>
                )}
            </div>
        </div>
    );
};

export default ReportCard;
