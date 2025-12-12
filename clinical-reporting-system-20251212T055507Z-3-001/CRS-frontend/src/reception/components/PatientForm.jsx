import React, { useState } from 'react';
import '../styles/PatientForm.css';

const PatientForm = ({ onSubmit, initialData = {} }) => {
    const [formData, setFormData] = useState({
        name: initialData.name || '',
        age: initialData.age || '',
        gender: initialData.gender || 'Male',
        contact: initialData.contact || '',
        bloodGroup: initialData.bloodGroup || '',
        address: initialData.address || ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form className="patient-form" onSubmit={handleSubmit}>
            <div className="form-grid">
                <div className="form-group">
                    <label>Full Name</label>
                    <input name="name" className="form-control" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label>Age</label>
                    <input name="age" type="number" className="form-control" value={formData.age} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label>Gender</label>
                    <select name="gender" className="form-control" value={formData.gender} onChange={handleChange}>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Contact Number</label>
                    <input name="contact" className="form-control" value={formData.contact} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label>Blood Group</label>
                    <select name="bloodGroup" className="form-control" value={formData.bloodGroup} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option>A+</option>
                        <option>A-</option>
                        <option>B+</option>
                        <option>B-</option>
                        <option>O+</option>
                        <option>O-</option>
                        <option>AB+</option>
                        <option>AB-</option>
                    </select>
                </div>
                <div className="form-group full-width">
                    <label>Address</label>
                    <textarea name="address" className="form-control" value={formData.address} onChange={handleChange} rows={3} />
                </div>
            </div>
            <button className="btn btn-primary mt-4">Save Patient Details</button>
        </form>
    );
};

export default PatientForm;
