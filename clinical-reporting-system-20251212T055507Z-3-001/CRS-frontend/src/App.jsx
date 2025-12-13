
import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ContactUs from './pages/ContactUs';
import LandingPage from './pages/LandingPage';
import Unauthorized from './pages/auth/UnauthorizedPage';
import MainLayout from './layouts/MainLayout';

// Import dashboard components
import AdminDashboard from './pages/dashboard/AdminDashboard';
import DoctorDashboard from './pages/dashboard/DoctorDashboard';
import DoctorLabRequests from './doctor/pages/DoctorLabRequests';
import DoctorLabReports from './doctor/pages/DoctorLabReports';
import DoctorAppointments from './doctor/pages/DoctorAppointments';
import DoctorPatients from './doctor/pages/DoctorPatients';
import DoctorProfile from './doctor/pages/DoctorProfile';
import ReceptionistDashboard from './pages/dashboard/ReceptionistDashboard';
import LabDashboard from './pages/dashboard/LabDashboard';
import LabTestProcessor from './pages/lab/LabTestProcessor';
import LabRequests from './pages/lab/LabRequests';
import LabReports from './pages/lab/LabReports';
import CreateLabReport from './pages/lab/CreateLabReport';
import PatientDashboard from './pages/dashboard/PatientDashboard';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientHistory from './pages/patient/PatientHistory';
import PatientLabReports from './pages/patient/PatientLabReports';
import PatientSettings from './pages/patient/PatientSettings';
import ManageUsers from './admin/pages/ManageUsers';
import SystemReports from './admin/pages/SystemReports';
import AdminSettings from './admin/pages/AdminSettings';
import SystemProfile from './admin/pages/SystemProfile';
import PatientRegister from './receptionist/pages/PatientRegister';
import AppointmentBooking from './receptionist/pages/AppointmentBooking';
import LabRequestManager from './receptionist/pages/LabRequestManager';

// AuthWrapper component to handle authentication state
const AuthWrapper = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children || <Outlet />;
};

// Role-based route wrapper
const RoleRoute = ({ roles, children }) => {
  const { user } = useAuth();

  if (!roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children || <Outlet />;
};

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected routes */}
      <Route element={<AuthWrapper />}>
        <Route
          path="/admin/*"
          element={
            <RoleRoute roles={['admin']}>
              <MainLayout>
                <Routes>
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<ManageUsers />} />
                  <Route path="reports" element={<SystemReports />} />
                  <Route path="system-profile" element={<SystemProfile />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Routes>
              </MainLayout>
            </RoleRoute>
          }
        />

        <Route
          path="/doctor/*"
          element={
            <RoleRoute roles={['doctor']}>
              <MainLayout>
                <Routes>
                  <Route path="dashboard" element={<DoctorDashboard />} />
                  <Route path="appointments" element={<DoctorAppointments />} />
                  <Route path="patients" element={<DoctorPatients />} />
                  <Route path="lab-request" element={<DoctorLabRequests />} />
                  <Route path="lab-reports" element={<DoctorLabReports />} />
                  <Route path="profile" element={<DoctorProfile />} />
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Routes>
              </MainLayout>
            </RoleRoute>
          }
        />

        <Route
          path="/receptionist/*"
          element={
            <RoleRoute roles={['reception', 'receptionist']}>
              <MainLayout>
                <Routes>
                  <Route index element={<ReceptionistDashboard />} />
                  <Route path="dashboard" element={<ReceptionistDashboard />} />
                  <Route path="register" element={<PatientRegister />} />
                  <Route path="book" element={<AppointmentBooking />} />
                  <Route path="lab-requests" element={<LabRequestManager />} />
                </Routes>
              </MainLayout>
            </RoleRoute>
          }
        />
        {/* Legacy redirect for cached clients */}
        <Route path="/reception/dashboard" element={<Navigate to="/receptionist" replace />} />

        <Route
          path="/lab/*"
          element={
            <RoleRoute roles={['lab']}>
              <MainLayout>
                <Routes>
                  <Route path="dashboard" element={<LabDashboard />} />
                  <Route path="requests" element={<LabRequests />} />
                  <Route path="reports" element={<LabReports />} />
                  <Route path="create-report/:testType" element={<CreateLabReport />} />
                  <Route path="process/:id" element={<LabTestProcessor />} />
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Routes>
              </MainLayout>
            </RoleRoute>
          }
        />

        <Route
          path="/patient/*"
          element={
            <RoleRoute roles={['patient']}>
              <MainLayout>
                <Routes>
                  <Route path="dashboard" element={<PatientDashboard />} />
                  <Route path="appointments" element={<PatientAppointments />} />
                  <Route path="history" element={<PatientHistory />} />
                  <Route path="reports" element={<PatientLabReports />} />
                  <Route path="settings" element={<PatientSettings />} />
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Routes>
              </MainLayout>
            </RoleRoute>
          }
        />
      </Route>

      {/* Catch all */}
      <Route
        path="*"
        element={
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-800">404</h1>
              <p className="text-gray-600 mt-2">Page not found</p>
              <button
                onClick={() => window.history.back()}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Go Back
              </button>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
