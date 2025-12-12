import React, { useState } from 'react';
import '../styles/SystemSettings.css';

const SystemSettings = () => {
    const [settings, setSettings] = useState({
        notifications: true,
        maintenanceMode: false,
        allowRegistration: true
    });

    const toggle = (key) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="settings-page">
            <h1>System Settings</h1>

            <div className="settings-section">
                <h2>General Configuration</h2>
                <div className="setting-item">
                    <div className="info">
                        <h3>Enable Notifications</h3>
                        <p>Allow system-wide email notifications.</p>
                    </div>
                    <label className="switch">
                        <input type="checkbox" checked={settings.notifications} onChange={() => toggle('notifications')} />
                        <span className="slider round"></span>
                    </label>
                </div>

                <div className="setting-item">
                    <div className="info">
                        <h3>Maintenance Mode</h3>
                        <p>Prevent users from logging in during maintenance.</p>
                    </div>
                    <label className="switch">
                        <input type="checkbox" checked={settings.maintenanceMode} onChange={() => toggle('maintenanceMode')} />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div>

            <div className="settings-section">
                <h2>Admin Profile</h2>
                <form className="profile-form">
                    <div className="form-group">
                        <label>Admin Name</label>
                        <input type="text" defaultValue="Super Admin" className="form-control" />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" defaultValue="admin@crs.com" className="form-control" readOnly />
                    </div>
                    <button className="btn btn-primary">Update Profile</button>
                </form>
            </div>
        </div>
    );
};

export default SystemSettings;
