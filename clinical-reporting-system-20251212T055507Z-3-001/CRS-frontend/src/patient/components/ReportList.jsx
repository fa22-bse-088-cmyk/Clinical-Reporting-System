import React from 'react';
import ReportCard from './ReportCard';
import '../styles/ReportList.css';

const ReportList = ({ reports }) => {
    return (
        <div className="report-list">
            {reports.map(r => (
                <ReportCard key={r.id} report={r} />
            ))}
            {reports.length === 0 && <p className="no-data">No lab reports found.</p>}
        </div>
    );
};

export default ReportList;
