import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useDoctorAuth } from './DoctorAuthContext';

const DoctorProtectedRoute = () => {
    const { isDoctorAuthenticated } = useDoctorAuth();

    if (!isDoctorAuthenticated) {
        return <Navigate to="/login" replace />; // Doctor uses main login or could have specific
    }

    return <Outlet />;
};

export default DoctorProtectedRoute;
