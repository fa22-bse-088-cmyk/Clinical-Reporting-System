import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DoctorProtectedRoute from '../auth/DoctorProtectedRoute';

// Placeholder imports for now, will create files next
import DoctorDashboard from '../doctor/pages/DoctorDashboard';
import TodayAppointments from '../doctor/pages/TodayAppointments';
import PatientHistory from '../doctor/pages/PatientHistory';
import PrescriptionPage from '../doctor/pages/PrescriptionPage';
import LabRequestPage from '../doctor/pages/LabRequestPage';
import DoctorProfile from '../doctor/pages/DoctorProfile';

import DoctorLayout from '../doctor/components/DoctorLayout';

const DoctorRoutes = () => {
    return (
        <Routes>
            <Route element={<DoctorProtectedRoute />}>
                <Route element={<DoctorLayout />}>
                    <Route path="/" element={<DoctorDashboard />} />
                    <Route path="/appointments" element={<TodayAppointments />} />
                    <Route path="/patients/:id" element={<PatientHistory />} />
                    <Route path="/prescriptions" element={<PrescriptionPage />} />
                    <Route path="/lab-request" element={<LabRequestPage />} />
                    <Route path="/profile" element={<DoctorProfile />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default DoctorRoutes;
