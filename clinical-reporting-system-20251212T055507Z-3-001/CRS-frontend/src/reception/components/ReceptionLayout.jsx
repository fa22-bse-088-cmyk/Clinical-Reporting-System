import React from 'react';
import { Outlet } from 'react-router-dom';
import ReceptionSidebar from './ReceptionSidebar';
import { useReceptionAuth } from '../../auth/ReceptionAuthContext';
import '../../layouts/MainLayout.css';

const ReceptionLayout = () => {
    const { receptionUser } = useReceptionAuth();

    return (
        <div className="main-layout">
            <ReceptionSidebar />
            <div className="main-content">
                <header className="navbar">
                    <div className="navbar-brand">Clinical Reporting System</div>
                    <div className="navbar-user">{receptionUser?.name || 'Receptionist'}</div>
                </header>
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default ReceptionLayout;
