import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AdminAuthProvider } from './auth/AdminAuthContext'
import { DoctorAuthProvider } from './auth/DoctorAuthContext'
import { ReceptionAuthProvider } from './auth/ReceptionAuthContext'
import { PatientAuthProvider } from './auth/PatientAuthContext'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <AdminAuthProvider>
          <DoctorAuthProvider>
            <ReceptionAuthProvider>
              <PatientAuthProvider>
                  <App />
              </PatientAuthProvider>
            </ReceptionAuthProvider>
          </DoctorAuthProvider>
        </AdminAuthProvider>
      </AuthProvider>
    </Router>
  </StrictMode>,
)
