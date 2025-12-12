import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminProtectedRoute from '../auth/AdminProtectedRoute';
import AdminDashboard from '../admin/pages/AdminDashboard';
import ManageUsers from '../admin/pages/ManageUsers';
import ManageDoctors from '../admin/pages/ManageDoctors';
import AppointmentMonitor from '../admin/pages/AppointmentMonitor';
import SystemSettings from '../admin/pages/SystemSettings';
import AdminLogin from '../admin/pages/AdminLogin';

import AdminLayout from '../admin/components/AdminLayout';

const AdminRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<AdminLogin />} />

            <Route element={<AdminProtectedRoute />}>
                <Route element={<AdminLayout />}>
                    <Route path="/" element={<AdminDashboard />} />
                    <Route path="/users" element={<ManageUsers />} />
                    <Route path="/doctors" element={<ManageDoctors />} />
                    <Route path="/appointments" element={<AppointmentMonitor />} />
                    <Route path="/settings" element={<SystemSettings />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default AdminRoutes;
