import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useReceptionAuth } from './ReceptionAuthContext';

const ReceptionProtectedRoute = () => {
    const { isReceptionAuthenticated } = useReceptionAuth();

    if (!isReceptionAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ReceptionProtectedRoute;
