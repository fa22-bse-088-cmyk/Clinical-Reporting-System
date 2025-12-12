import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-page">
            <header className="landing-header">
                <div className="logo">CRS</div>
                <button className="btn-login" onClick={() => navigate('/login')}>Login</button>
            </header>

            <main className="hero-section">
                <div className="hero-content">
                    <h1>Your Health, Our Priority</h1>
                    <p>Advanced Clinical Reporting System for seamless healthcare management.</p>
                    <div className="cta-group">
                        <button className="btn-primary" onClick={() => navigate('/login')}>Get Started</button>
                        <button className="btn-outline" onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}>Learn More</button>
                    </div>
                </div>
            </main>

            <section id="features" className="features-section">
                <h2>Why Choose CRS?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <h3>For Doctors</h3>
                        <p>Manage appointments, view patient history, and write prescriptions efficiently.</p>
                    </div>
                    <div className="feature-card">
                        <h3>For Patients</h3>
                        <p>Access your medical records, lab reports, and prescriptions anytime, anywhere.</p>
                    </div>
                    <div className="feature-card">
                        <h3>For Admin</h3>
                        <p>Streamline hospital operations with comprehensive management tools.</p>
                    </div>
                </div>
            </section>

            <footer className="landing-footer">
                <p>&copy; {new Date().getFullYear()} Clinical Reporting System. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default LandingPage;
