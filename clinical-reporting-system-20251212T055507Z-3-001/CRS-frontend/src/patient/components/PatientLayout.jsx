import React from 'react';
import { Outlet } from 'react-router-dom';
import PatientSidebar from './PatientSidebar';
import { usePatientAuth } from '../../auth/PatientAuthContext';
import '../../layouts/MainLayout.css';

const PatientLayout = () => {
    const { patientUser } = usePatientAuth();

    return (
        <div className="main-layout">
            <PatientSidebar />
            <div className="main-content">
                <header className="navbar">
                    <div className="navbar-brand">Clinical Reporting System</div>
                    <div className="navbar-user">{patientUser?.name || 'Patient'}</div>
                </header>
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default PatientLayout;
