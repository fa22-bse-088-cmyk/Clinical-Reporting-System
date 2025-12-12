import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ReceptionProtectedRoute from '../auth/ReceptionProtectedRoute';

// Placeholder imports
import ReceptionDashboard from '../reception/pages/ReceptionDashboard';
import AddPatient from '../reception/pages/AddPatient';
import PatientList from '../reception/pages/PatientList';
import BookAppointment from '../reception/pages/BookAppointment';
import AppointmentList from '../reception/pages/AppointmentList';
import ReceptionProfile from '../reception/pages/ReceptionProfile';

import ReceptionLayout from '../reception/components/ReceptionLayout';

const ReceptionRoutes = () => {
    return (
        <Routes>
            <Route element={<ReceptionProtectedRoute />}>
                <Route element={<ReceptionLayout />}>
                    <Route path="/" element={<ReceptionDashboard />} />
                    <Route path="/patients/add" element={<AddPatient />} />
                    <Route path="/patients" element={<PatientList />} />
                    <Route path="/appointments/book" element={<BookAppointment />} />
                    <Route path="/appointments" element={<AppointmentList />} />
                    <Route path="/profile" element={<ReceptionProfile />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default ReceptionRoutes;
