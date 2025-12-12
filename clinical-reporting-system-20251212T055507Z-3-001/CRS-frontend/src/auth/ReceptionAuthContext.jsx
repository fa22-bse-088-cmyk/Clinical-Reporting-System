import React, { createContext, useContext } from 'react';
import { useAuth } from '../contexts/AuthContext';

const ReceptionAuthContext = createContext();

export const useReceptionAuth = () => useContext(ReceptionAuthContext);

export const ReceptionAuthProvider = ({ children }) => {
    const { user, login, logout } = useAuth();
    const receptionUser = user?.role === 'reception' ? user : null;

    const value = {
        receptionUser,
        receptionLogin: login,
        receptionLogout: logout,
        isReceptionAuthenticated: !!receptionUser
    };

    return (
        <ReceptionAuthContext.Provider value={value}>
            {children}
        </ReceptionAuthContext.Provider>
    );
};
