import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { usePatientAuth } from './PatientAuthContext';

const PatientProtectedRoute = () => {
    const { isPatientAuthenticated } = usePatientAuth();

    if (!isPatientAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default PatientProtectedRoute;
