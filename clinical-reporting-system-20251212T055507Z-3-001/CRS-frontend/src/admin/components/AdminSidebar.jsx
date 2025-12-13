import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  FiHome, 
  FiUsers, 
  FiUserPlus, 
  FiCalendar, 
  FiSettings, 
  FiPieChart,
  FiFileText,
  FiHelpCircle
} from 'react-icons/fi';
import './AdminSidebar.css';

const AdminSidebar = ({ isOpen = true, onClose }) => {
  const location = useLocation();
  
  const links = [
    { 
      to: '/admin', 
      icon: <FiHome size={20} />, 
      label: 'Dashboard',
      end: true
    },
    { 
      to: '/admin/users', 
      icon: <FiUsers size={20} />, 
      label: 'Manage Users',
      badge: 5
    },
    { 
      to: '/admin/doctors', 
      icon: <FiUserPlus size={20} />, 
      label: 'Manage Doctors',
      badge: 2
    },
    { 
      to: '/admin/appointments', 
      icon: <FiCalendar size={20} />, 
      label: 'Appointments',
      badge: 12
    },
    { 
      to: '/admin/reports', 
      icon: <FiPieChart size={20} />, 
      label: 'Reports'
    },
    { 
      to: '/admin/documents', 
      icon: <FiFileText size={20} />, 
      label: 'Documents'
    },
    { 
      to: '/admin/settings', 
      icon: <FiSettings size={20} />, 
      label: 'Settings'
    },
  ];

  return (
    <aside className={`admin-sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <div className="logo-container">
          <div className="logo">
            <span>CRS</span>
          </div>
          <h2>Admin Panel</h2>
        </div>
        <button className="close-sidebar" onClick={onClose}>
          &times;
        </button>
      </div>
      
      <nav className="sidebar-nav">
        <div className="nav-section">
          <h3 className="section-title">MAIN</h3>
          <ul className="nav-links">
            {links.slice(0, 5).map((link) => {
              const isActive = link.end 
                ? location.pathname === link.to
                : location.pathname.startsWith(link.to);
                
              return (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    end={link.end}
                  >
                    <span className="nav-icon">{link.icon}</span>
                    <span className="nav-label">{link.label}</span>
                    {link.badge && <span className="nav-badge">{link.badge}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
        
        <div className="nav-section">
          <h3 className="section-title">PREFERENCES</h3>
          <ul className="nav-links">
            {links.slice(5).map((link) => {
              const isActive = link.end 
                ? location.pathname === link.to
                : location.pathname.startsWith(link.to);
                
              return (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    end={link.end}
                  >
                    <span className="nav-icon">{link.icon}</span>
                    <span className="nav-label">{link.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
      
      <div className="sidebar-footer">
        <div className="help-card">
          <div className="help-icon">
            <FiHelpCircle size={24} />
          </div>
          <div className="help-content">
            <h4>Need Help?</h4>
            <p>Check our documentation or contact support</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
