import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PatientInfo from '../components/PatientInfo';
import PatientHistoryTimeline from '../components/PatientHistoryTimeline';
import { fetchPatientHistory } from '../../services/doctorApi';
import '../styles/PatientHistory.css';

const PatientHistory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState({ profile: null, visits: [], labReports: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPatientHistory(parseInt(id)).then(res => {
            setData(res);
            setLoading(false);
        });
    }, [id]);

    if (loading) return <div>Loading patient file...</div>;
    if (!data.profile) return <div>Patient not found.</div>;

    return (
        <div className="patient-history-page">
            <div className="header-actions">
                <h1>Patient File</h1>
                <div className="btn-group">
                    <button className="btn btn-secondary" onClick={() => navigate('/doctor/appointments')}>Back</button>
                    <button className="btn btn-primary" onClick={() => navigate('/doctor/prescriptions', { state: { patientId: id } })}>Write Prescription</button>
                </div>
            </div>

            <PatientInfo patient={data.profile} />

            <div className="history-grid">
                <PatientHistoryTimeline visits={data.visits} />

                <div className="lab-reports-card">
                    <h3>Lab Reports</h3>
                    <ul className="report-list">
                        {data.labReports.map(report => (
                            <li key={report.id} className="report-item">
                                <span>{report.testName}</span>
                                <span className={`status ${report.status.toLowerCase()}`}>{report.status}</span>
                            </li>
                        ))}
                        {data.labReports.length === 0 && <li>No lab reports found.</li>}
                    </ul>
                    <button
                        className="btn btn-link mt-2"
                        onClick={() => navigate('/doctor/lab-request', { state: { patientId: id } })}
                    >
                        Request New Test
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PatientHistory;
