import React, { createContext, useContext } from 'react';
import { useAuth } from '../contexts/AuthContext';

const PatientAuthContext = createContext();

export const usePatientAuth = () => useContext(PatientAuthContext);

export const PatientAuthProvider = ({ children }) => {
    const { user, login, logout } = useAuth();
    const patientUser = user?.role === 'patient' ? user : null;

    const value = {
        patientUser,
        patientLogin: login,
        patientLogout: logout,
        isPatientAuthenticated: !!patientUser
    };

    return (
        <PatientAuthContext.Provider value={value}>
            {children}
        </PatientAuthContext.Provider>
    );
};
