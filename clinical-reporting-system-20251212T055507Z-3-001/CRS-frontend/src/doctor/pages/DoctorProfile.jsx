import React, { useState, useEffect } from 'react';
import { fetchDoctors, updateDoctorProfile } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';
import '../../doctor/styles/DoctorProfile.css';

const DoctorProfile = () => {
    const { user, updateLocalUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profileId, setProfileId] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contact: '',
        specialization: '',
        qualifications: '',
        licenseNumber: '',
        experience: '',
        bio: '',
        startTime: '',
        endTime: ''
    });

    useEffect(() => {
        if (user) loadData();
    }, [user]);

    const loadData = async () => {
        try {
            setLoading(true);
            console.log('Current user:', user);
            const doctors = await fetchDoctors();
            console.log('All doctors:', doctors);

            // Try multiple ways to match the doctor profile
            const myProfile = doctors.find(d => {
                const userIdToMatch = d.userId?._id || d.userId;
                const currentUserId = user._id || user.id;
                console.log('Comparing:', userIdToMatch, 'with', currentUserId);
                return userIdToMatch === currentUserId ||
                    userIdToMatch?.toString() === currentUserId?.toString();
            });

            console.log('Found profile:', myProfile);

            if (myProfile) {
                setProfileId(myProfile._id);
                const userData = myProfile.userId || {};

                // Set form data with multiple fallbacks
                const newFormData = {
                    name: userData.name || user.name || '',
                    email: userData.email || user.email || '',
                    contact: userData.contact?.phone || userData.contact || '',
                    specialization: myProfile.specialization || '',
                    qualifications: myProfile.qualifications || '',
                    licenseNumber: myProfile.licenseNumber || '',
                    experience: myProfile.experience || '',
                    bio: myProfile.bio || '',
                    startTime: myProfile.startTime || '',
                    endTime: myProfile.endTime || ''
                };

                console.log('Setting form data:', newFormData);
                setFormData(newFormData);
            } else {
                // If no profile found, at least populate user data from context
                console.log('No doctor profile found, using user context data');
                setFormData(prev => ({
                    ...prev,
                    name: user.name || '',
                    email: user.email || ''
                }));
            }
        } catch (error) {
            console.error("Failed to load profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (profileId) {
                await updateDoctorProfile(profileId, formData);

                // Update local context
                updateLocalUser({
                    name: formData.name,
                    email: formData.email,
                    contact: formData.contact
                });

                alert('Profile updated successfully!');
            }
        } catch (error) {
            console.error("Update failed", error);
            alert("Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading profile...</div>;

    return (
        <div className="doctor-profile-page">
            <div className="profile-layout">
                {/* Left Side: Summary Card */}
                <aside>
                    <div className="profile-card">
                        <div className="profile-avatar-large">
                            {formData.name.charAt(0)}
                        </div>
                        <h2 className="profile-name">Dr. {formData.name}</h2>
                        <p className="profile-role">{formData.specialization || 'General Physician'}</p>

                        <div className="profile-stats">
                            <div className="stat-item">
                                <span className="stat-value">{formData.experience || 0}</span>
                                <span className="stat-label">Years Exp.</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">
                                    {formData.startTime && formData.endTime ? 'Yes' : 'No'}
                                </span>
                                <span className="stat-label">Timings Set</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Right Side: Edit Form */}
                <main>
                    <form onSubmit={handleSubmit} className="settings-panel">
                        <div className="panel-header">
                            <h1 className="panel-title">Profile Settings</h1>
                            <p className="panel-desc">Update your professional details, timings, and personal information.</p>
                        </div>

                        <div className="form-body">
                            {/* Section 1: Personal Info */}
                            <div className="form-section">
                                <h3 className="form-section-title">👤 Personal Information</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            className="form-input"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            className="form-input"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Contact Number</label>
                                        <input
                                            type="tel"
                                            name="contact"
                                            className="form-input"
                                            value={formData.contact}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Professional Info */}
                            <div className="form-section">
                                <h3 className="form-section-title">🏥 Professional Details</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Specialization</label>
                                        <input
                                            type="text"
                                            name="specialization"
                                            className="form-input"
                                            placeholder="e.g. Cardiologist"
                                            value={formData.specialization}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">License Number</label>
                                        <input
                                            type="text"
                                            name="licenseNumber"
                                            className="form-input"
                                            value={formData.licenseNumber}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label className="form-label">Qualifications / Degrees</label>
                                        <input
                                            type="text"
                                            name="qualifications"
                                            className="form-input"
                                            placeholder="e.g. MBBS, MD, FCPS"
                                            value={formData.qualifications}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Years of Experience</label>
                                        <input
                                            type="number"
                                            name="experience"
                                            className="form-input"
                                            value={formData.experience}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Availability Start Time</label>
                                        <input
                                            type="time"
                                            name="startTime"
                                            className="form-input"
                                            value={formData.startTime}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Availability End Time</label>
                                        <input
                                            type="time"
                                            name="endTime"
                                            className="form-input"
                                            value={formData.endTime}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="form-group full-width">
                                        <label className="form-label">Professional Bio</label>
                                        <textarea
                                            name="bio"
                                            className="form-textarea"
                                            placeholder="Write a short bio about your practice..."
                                            value={formData.bio}
                                            onChange={handleChange}
                                        ></textarea>
                                    </div>
                                </div>
                            </div>

                            <button type="submit" className="btn-save" disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
};

export default DoctorProfile;
