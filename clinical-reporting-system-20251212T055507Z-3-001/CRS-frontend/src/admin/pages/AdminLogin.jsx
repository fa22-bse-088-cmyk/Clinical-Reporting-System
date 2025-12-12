import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../auth/AdminAuthContext';
import '../styles/AdminLogin.css';

const AdminLogin = () => {
    const [email, setEmail] = useState('admin@crs.com');
    const [password, setPassword] = useState('password');
    const [error, setError] = useState('');
    const { adminLogin } = useAdminAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await adminLogin(email, password);
            navigate('/admin');
        } catch (err) {
            setError('Invalid Admin Credentials');
        }
    };

    return (
        <div className="admin-login-container">
            <div className="login-card">
                <h2>Admin Portal</h2>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            className="form-control"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button className="btn btn-primary w-full">Login to Admin Panel</button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
