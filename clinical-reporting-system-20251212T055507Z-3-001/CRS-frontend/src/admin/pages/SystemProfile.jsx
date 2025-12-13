import React, { useState, useEffect } from 'react';
import { fetchSystemProfile, updateSystemProfile } from '../../services/systemProfileApi';
import '../styles/SystemProfile.css';

const SystemProfile = () => {
    const [formData, setFormData] = useState({
        systemName: '',
        phone: '',
        email: '',
        address: ''
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const profile = await fetchSystemProfile();
            setFormData({
                systemName: profile.systemName || '',
                phone: profile.phone || '',
                email: profile.email || '',
                address: profile.address || ''
            });
        } catch (err) {
            console.error('Failed to load system profile:', err);
            setMessage({ type: 'error', text: 'Failed to load system profile' });
        } finally {
            setInitialLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        setLoading(true);

        try {
            await updateSystemProfile(formData);
            setMessage({ type: 'success', text: 'System profile updated successfully!' });
        } catch (err) {
            console.error('Failed to update system profile:', err);
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update system profile' });
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return <div className="system-profile-page">Loading...</div>;
    }

    return (
        <div className="system-profile-page">
            <h1>System Profile</h1>
            <p className="subtitle">Manage system-wide settings and contact information</p>

            {message.text && (
                <div className={`alert ${message.type === 'error' ? 'alert-danger' : 'alert-success'}`}>
                    {message.text}
                </div>
            )}

            <div className="profile-form-card">
                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <h2>System Information</h2>
                        <div className="form-group">
                            <label>System Name</label>
                            <input
                                type="text"
                                name="systemName"
                                className="form-control"
                                value={formData.systemName}
                                onChange={handleChange}
                                required
                                placeholder="e.g., Clinical Reporting System"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <h2>Contact Information</h2>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="text"
                                name="phone"
                                className="form-control"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                placeholder="e.g., +1 (555) 123-4567"
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="e.g., info@crs-health.com"
                            />
                        </div>

                        <div className="form-group">
                            <label>Office Address</label>
                            <textarea
                                name="address"
                                className="form-control"
                                value={formData.address}
                                onChange={handleChange}
                                required
                                rows="3"
                                placeholder="e.g., 123 Healthcare Ave, Medical District, NY 10001"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SystemProfile;
