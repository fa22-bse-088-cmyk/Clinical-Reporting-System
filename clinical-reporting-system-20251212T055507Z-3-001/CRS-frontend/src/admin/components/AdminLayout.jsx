import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiBell, FiUser, FiLogOut, FiSettings, FiHelpCircle } from 'react-icons/fi';
import AdminSidebar from './AdminSidebar';
import './AdminLayout.css';

const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const navigate = useNavigate();

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
    const toggleUserMenu = () => setUserMenuOpen(!userMenuOpen);

    const handleLogout = () => {
        // Add logout logic here
        navigate('/admin/login');
    };

    return (
        <div className="admin-layout">
            <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            
            <div className={`main-content ${!sidebarOpen ? 'expanded' : ''}`}>
                <header className="admin-header">
                    <div className="header-left">
                        <button className="menu-toggle" onClick={toggleSidebar}>
                            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                        </button>
                        <h1 className="page-title">Admin Dashboard</h1>
                    </div>
                    
                    <div className="header-right">
                        <button className="notification-btn">
                            <FiBell size={20} />
                            <span className="notification-badge">3</span>
                        </button>
                        
                        <div className="user-menu-container">
                            <button className="user-btn" onClick={toggleUserMenu}>
                                <div className="user-avatar">
                                    <FiUser size={20} />
                                </div>
                                <span>Admin User</span>
                                <span className={`dropdown-arrow ${userMenuOpen ? 'open' : ''}`}>▼</span>
                            </button>
                            
                            {userMenuOpen && (
                                <div className="user-dropdown">
                                    <button className="dropdown-item">
                                        <FiUser className="dropdown-icon" />
                                        Profile
                                    </button>
                                    <button className="dropdown-item">
                                        <FiSettings className="dropdown-icon" />
                                        Settings
                                    </button>
                                    <button className="dropdown-item">
                                        <FiHelpCircle className="dropdown-icon" />
                                        Help
                                    </button>
                                    <div className="dropdown-divider"></div>
                                    <button className="dropdown-item text-red-500" onClick={handleLogout}>
                                        <FiLogOut className="dropdown-icon" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>
                
                <main className="admin-main-content">
                    <div className="content-container">
                        <Outlet />
                    </div>
                </main>
                
                <footer className="admin-footer">
                    <p>© {new Date().getFullYear()} Clinical Reporting System - Admin Panel</p>
                    <div className="footer-links">
                        <a href="#privacy">Privacy Policy</a>
                        <a href="#terms">Terms of Service</a>
                        <a href="#help">Help Center</a>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default AdminLayout;
