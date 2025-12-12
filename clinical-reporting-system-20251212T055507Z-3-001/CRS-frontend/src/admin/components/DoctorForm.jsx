import React, { useState } from 'react';
import '../styles/DoctorForm.css';

const DoctorForm = ({ onClose, onAdd }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        specialization: '',
        experience: '',
        password: 'password'
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onAdd({ ...formData, role: 'doctor' });
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Add New Doctor</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Doctor Name</label>
                        <input
                            name="name"
                            className="form-control"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            name="email"
                            type="email"
                            className="form-control"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Specialization</label>
                        <input
                            name="specialization"
                            className="form-control"
                            value={formData.specialization}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Cardiology"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Experience (Years)</label>
                        <input
                            name="experience"
                            type="number"
                            className="form-control"
                            value={formData.experience}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Add Doctor</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DoctorForm;
