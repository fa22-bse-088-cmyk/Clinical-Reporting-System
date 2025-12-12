import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import Navbar from '../../layouts/Navbar'; // Reuse Navbar if compatible, or make dummy
import '../../layouts/MainLayout.css'; // Reuse main layout styles

const AdminLayout = () => {
    return (
        <div className="main-layout">
            <AdminSidebar />
            <div className="main-content">
                {/* We can reuse Navbar but it uses 'useAuth'. 
            For now, let's just make a simple top bar to avoid context conflict if they are different. 
            Or we can wrap AdminAuthProvider to provide 'user' shape expected by Navbar.
            Let's make a simple admin header.
        */}
                <header className="navbar">
                    <div className="navbar-brand">System Admin</div>
                    <div className="navbar-user">Super Admin</div>
                </header>
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
