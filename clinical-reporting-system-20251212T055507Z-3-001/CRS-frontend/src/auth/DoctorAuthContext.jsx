import React, { createContext, useContext } from 'react';
import { useAuth } from '../contexts/AuthContext';

const DoctorAuthContext = createContext();

export const useDoctorAuth = () => useContext(DoctorAuthContext);

export const DoctorAuthProvider = ({ children }) => {
    const { user, login, logout } = useAuth();
    const doctorUser = user?.role === 'doctor' ? user : null;

    const value = {
        doctorUser,
        doctorLogin: login,
        doctorLogout: logout,
        isDoctorAuthenticated: !!doctorUser
    };

    return (
        <DoctorAuthContext.Provider value={value}>
            {children}
        </DoctorAuthContext.Provider>
    );
};
