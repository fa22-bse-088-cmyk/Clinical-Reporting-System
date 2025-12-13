import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchPatients } from '../../services/doctorApi';
import { updatePatientProfile } from '../../services/patientApi';
import '../../patient/styles/PatientHistory.css'; // Reuse History styles for cards

const PatientSettings = () => {
    const { user, updateLocalUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [formData, setFormData] = useState({
        name: '',
        contact: '',
        dateOfBirth: '',
        gender: '',
        bloodGroup: '',
        medicalHistory: ''
    });

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            try {
                // We fetch all patients to find the one linked to this user
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    setProfile(myProfile);
                    setFormData({
                        name: myProfile.userId?.name || user.name || '',
                        contact: myProfile.userId?.contact || user.contact || '',
                        // Handle date format for input type="date"
                        dateOfBirth: myProfile.dateOfBirth ? new Date(myProfile.dateOfBirth).toISOString().split('T')[0] : '',
                        gender: myProfile.gender || '',
                        bloodGroup: myProfile.bloodGroup || '',
                        medicalHistory: Array.isArray(myProfile.medicalHistory) ? myProfile.medicalHistory.join('\n') : (myProfile.medicalHistory || '')
                    });
                }
            } catch (error) {
                console.error("Failed to load profile", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            if (!profile) return;

            // Prepare payload
            // Medical history is array in backend, typically. Or string?
            // Patient.js model: medicalHistory: [String]
            // We should split by newline or comma if it's text area
            const payload = {
                ...formData,
                medicalHistory: formData.medicalHistory ? formData.medicalHistory.split('\n').filter(s => s.trim()) : []
            };

            await updatePatientProfile(profile._id || profile.id, payload);

            // Update local user state immediately for real-time reflection in Sidebar/Header
            if (formData.name || formData.contact) {
                updateLocalUser({
                    name: formData.name,
                    contact: formData.contact
                });
            }

            setMessage({ type: 'success', text: 'Profile updated successfully!' });

            // Scroll to top or show toast
        } catch (error) {
            console.error("Update failed", error);
            setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 history-container">Loading...</div>;

    return (
        <div className="history-container">
            <div className="history-wrapper">
                <h1 className="page-title">Settings</h1>

                {message.text && (
                    <div className={`card p-4 mb-4 ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`} style={{ borderRadius: '0.5rem' }}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="history-grid">
                        {/* Personal Details Card */}
                        <div className="card">
                            <h3 className="section-title">Personal Details</h3>
                            <div className="details-list">
                                <div className="detail-item" style={{ display: 'block' }}>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem' }}>Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="form-control"
                                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                                    />
                                </div>
                                <div className="detail-item" style={{ display: 'block' }}>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem' }}>Contact Number</label>
                                    <input
                                        type="text"
                                        name="contact"
                                        value={formData.contact}
                                        onChange={handleChange}
                                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                                    />
                                </div>
                                <div className="detail-item" style={{ display: 'block' }}>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem' }}>Date of Birth</label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={formData.dateOfBirth}
                                        onChange={handleChange}
                                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                                    />
                                </div>
                                <div className="detail-item" style={{ display: 'block' }}>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem' }}>Gender</label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleChange}
                                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div className="detail-item" style={{ display: 'block' }}>
                                    <label className="label" style={{ display: 'block', marginBottom: '0.5rem' }}>Blood Group</label>
                                    <select
                                        name="bloodGroup"
                                        value={formData.bloodGroup}
                                        onChange={handleChange}
                                        style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '0.375rem' }}
                                    >
                                        <option value="">Select Blood Group</option>
                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Medical Profile Card */}
                        <div className="card">
                            <h3 className="section-title">Medical Profile</h3>
                            <div className="medical-box" style={{ height: 'auto', minHeight: '100%' }}>
                                <h4 className="medical-label">Known Conditions / History</h4>
                                <textarea
                                    name="medicalHistory"
                                    value={formData.medicalHistory}
                                    onChange={handleChange}
                                    placeholder="Enter any known medical conditions, allergies, or past surgeries..."
                                    style={{
                                        width: '100%',
                                        minHeight: '200px',
                                        padding: '0.75rem',
                                        border: '1px solid #d1d5db',
                                        borderRadius: '0.375rem',
                                        resize: 'vertical',
                                        lineHeight: '1.5'
                                    }}
                                />
                                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.5rem' }}>
                                    Separate multiple entries with a new line.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                backgroundColor: '#2563eb',
                                color: 'white',
                                padding: '0.75rem 2rem',
                                borderRadius: '0.5rem',
                                fontWeight: '600',
                                border: 'none',
                                cursor: saving ? 'not-allowed' : 'pointer',
                                opacity: saving ? 0.7 : 1
                            }}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PatientSettings;
