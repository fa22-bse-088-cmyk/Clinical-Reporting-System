import React, { createContext, useContext } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AdminAuthContext = createContext();

export const useAdminAuth = () => useContext(AdminAuthContext);

export const AdminAuthProvider = ({ children }) => {
    const { user, login, logout } = useAuth();
    const adminUser = user?.role === 'admin' ? user : null;

    const value = {
        adminUser,
        adminLogin: login,
        adminLogout: logout,
        isAdminAuthenticated: !!adminUser
    };

    return (
        <AdminAuthContext.Provider value={value}>
            {children}
        </AdminAuthContext.Provider>
    );
};
