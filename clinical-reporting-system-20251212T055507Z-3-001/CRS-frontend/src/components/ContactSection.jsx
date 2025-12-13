import React, { useState, useEffect } from 'react';
import api from '../config/api';
import { fetchSystemProfile } from '../services/systemProfileApi';
import './ContactSection.css';

const ContactSection = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [systemProfile, setSystemProfile] = useState({
        systemName: 'Clinical Reporting System',
        phone: '+1 (555) 123-4567',
        email: 'info@crs-health.com',
        address: '123 Healthcare Ave, Medical District, NY 10001'
    });
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadSystemProfile();
    }, []);

    const loadSystemProfile = async () => {
        try {
            const profile = await fetchSystemProfile();
            setSystemProfile(profile);
        } catch (error) {
            console.error('Failed to load system profile:', error);
            // Keep default values if fetch fails
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            await api.post('/contact', formData);
            setStatus({ type: 'success', message: 'Message sent successfully! We will get back to you soon.' });
            setFormData({ name: '', email: '', subject: '', message: '' });
        } catch (error) {
            console.error('Contact form error:', error);
            setStatus({ type: 'error', message: 'Failed to send message. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <section className="contact-section" id="contact">
            <div className="contact-container">
                <div className="contact-header-section">
                    <h2>Get in Touch</h2>
                    <p>Have questions? We're here to help you.</p>
                </div>

                <div className="contact-grid">
                    <div className="contact-info-card">
                        <div className="info-block">
                            <div className="icon">📍</div>
                            <div>
                                <h3>Visit Us</h3>
                                <p>{systemProfile.address}</p>
                            </div>
                        </div>
                        <div className="info-block">
                            <div className="icon">📞</div>
                            <div>
                                <h3>Call Us</h3>
                                <p>{systemProfile.phone}<br />Mon-Fri, 9am - 5pm</p>
                            </div>
                        </div>
                        <div className="info-block">
                            <div className="icon">📧</div>
                            <div>
                                <h3>Email Us</h3>
                                <p>{systemProfile.email}</p>
                            </div>
                        </div>
                    </div>

                    <div className="contact-form-wrapper">
                        <form onSubmit={handleSubmit}>
                            {status.message && (
                                <div className={`status-alert ${status.type}`}>
                                    {status.message}
                                </div>
                            )}
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Your Name"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="your@email.com"
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Subject</label>
                                <input
                                    type="text"
                                    name="subject"
                                    required
                                    value={formData.subject}
                                    onChange={handleChange}
                                    placeholder="How can we help?"
                                />
                            </div>
                            <div className="form-group">
                                <label>Message</label>
                                <textarea
                                    name="message"
                                    required
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Your message..."
                                ></textarea>
                            </div>
                            <button type="submit" className="btn-send" disabled={loading}>
                                {loading ? 'Sending...' : 'Send Message'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ContactSection;
