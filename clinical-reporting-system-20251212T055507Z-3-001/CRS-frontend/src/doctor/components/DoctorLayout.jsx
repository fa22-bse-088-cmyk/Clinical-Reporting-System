import React from 'react';
import { Outlet } from 'react-router-dom';
import DoctorSidebar from './DoctorSidebar';
import { useDoctorAuth } from '../../auth/DoctorAuthContext';
import '../../layouts/MainLayout.css'; // Reuse main layout styles

const DoctorLayout = () => {
    const { doctorUser } = useDoctorAuth();

    return (
        <div className="main-layout">
            <DoctorSidebar />
            <div className="main-content">
                <header className="navbar">
                    <div className="navbar-brand">Clinical Reporting System</div>
                    <div className="navbar-user">{doctorUser?.name || 'Doctor'}</div>
                </header>
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DoctorLayout;
