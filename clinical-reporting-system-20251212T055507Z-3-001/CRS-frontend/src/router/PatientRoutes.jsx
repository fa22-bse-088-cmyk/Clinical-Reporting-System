import React from 'react';
import { Routes, Route } from 'react-router-dom';
import PatientProtectedRoute from '../auth/PatientProtectedRoute';

// Placeholder imports
import PatientDashboard from '../patient/pages/PatientDashboard';
import MyAppointments from '../patient/pages/MyAppointments';
import MyPrescriptions from '../patient/pages/MyPrescriptions';
import MyReports from '../patient/pages/MyReports';
import MedicalHistory from '../patient/pages/MedicalHistory';
import PatientProfile from '../patient/pages/PatientProfile';

import PatientLayout from '../patient/components/PatientLayout';

const PatientRoutes = () => {
    return (
        <Routes>
            <Route element={<PatientProtectedRoute />}>
                <Route element={<PatientLayout />}>
                    <Route path="/" element={<PatientDashboard />} />
                    <Route path="/appointments" element={<MyAppointments />} />
                    <Route path="/prescriptions" element={<MyPrescriptions />} />
                    <Route path="/reports" element={<MyReports />} />
                    <Route path="/history" element={<MedicalHistory />} />
                    <Route path="/profile" element={<PatientProfile />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default PatientRoutes;
