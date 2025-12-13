import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ContactUs.css';

const ContactUs = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        // Here you would typically send the data to your backend
        console.log('Form submitted:', formData);
        alert('Thank you for contacting us! We will get back to you shortly.');
        navigate('/');
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="contact-page">
            <header className="contact-header">
                <div className="contact-logo" onClick={() => navigate('/')}>CRS</div>
                <button className="btn-back" onClick={() => navigate('/')}>Back to Home</button>
            </header>

            <div className="contact-hero">
                <h1>Get in Touch</h1>
                <p>Have questions about the Clinical Reporting System? We're here to help.</p>
            </div>

            <div className="contact-content">
                <div className="info-card">
                    <div className="info-item">
                        <h3>📍 Our Location</h3>
                        <p>123 Healthcare Ave,<br />Medical District, NY 10001</p>
                    </div>
                    <div className="info-item">
                        <h3>📞 Phone</h3>
                        <p>+1 (555) 123-4567<br />Mon-Fri, 9am - 5pm</p>
                    </div>
                    <div className="info-item">
                        <h3>📧 Email</h3>
                        <p>info@crs-health.com<br />support@crs-health.com</p>
                    </div>
                </div>

                <div className="contact-form-card">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                required
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                required
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Subject</label>
                            <input
                                type="text"
                                name="subject"
                                className="form-input"
                                required
                                value={formData.subject}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Message</label>
                            <textarea
                                name="message"
                                className="form-textarea"
                                required
                                value={formData.message}
                                onChange={handleChange}
                            ></textarea>
                        </div>
                        <button type="submit" className="btn-submit">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ContactUs;
