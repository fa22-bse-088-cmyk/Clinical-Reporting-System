import React, { useEffect, useState } from 'react';
import ReportList from '../components/ReportList';
import { fetchMyReports } from '../../services/patientApi';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../styles/MyReports.css';

const MyReports = () => {
    const { patientUser } = usePatientAuth();
    const [reports, setReports] = useState([]);

    useEffect(() => {
        if (patientUser?.patientProfileId) {
            fetchMyReports(patientUser.patientProfileId).then(setReports);
        }
    }, [patientUser]);

    return (
        <div className="my-reports-page">
            <header className="page-header">
                <h1>Lab Reports</h1>
            </header>
            <ReportList reports={reports} />
        </div>
    );
};

export default MyReports;
