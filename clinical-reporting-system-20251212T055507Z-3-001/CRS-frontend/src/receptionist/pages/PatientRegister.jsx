import React, { useState } from 'react';
import { registerPatient } from '../../services/receptionistApi';

const PatientRegister = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        dateOfBirth: '',
        gender: 'male',
        bloodGroup: 'O+',
        medicalHistory: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const historyArray = formData.medicalHistory.split(',').map(s => s.trim());
            await registerPatient({ ...formData, medicalHistory: historyArray });
            alert('Patient Registered Successfully');
            // Optional: Redirect or clear form
            setFormData({
                name: '',
                email: '',
                password: '',
                phone: '',
                dateOfBirth: '',
                gender: 'male',
                bloodGroup: 'O+',
                medicalHistory: ''
            });
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Registration Failed');
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Register New Patient</h1>
            <div className="bg-white p-6 rounded-lg shadow w-full max-w-3xl">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium">Full Name</label>
                            <input name="name" value={formData.name} onChange={handleChange} required className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Email</label>
                            <input name="email" type="email" value={formData.email} onChange={handleChange} required className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Password</label>
                            <input name="password" type="password" value={formData.password} onChange={handleChange} required className="w-full border p-2 rounded" placeholder="Set patient password" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Phone</label>
                            <input name="phone" value={formData.phone} onChange={handleChange} required className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Date of Birth</label>
                            <input name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} required className="w-full border p-2 rounded" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Gender</label>
                            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full border p-2 rounded">
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Blood Group</label>
                            <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="w-full border p-2 rounded">
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Medical History (comma separated)</label>
                        <textarea name="medicalHistory" value={formData.medicalHistory} onChange={handleChange} className="w-full border p-2 rounded" placeholder="Diabetes, Hypertension..." />
                    </div>
                    <div className="flex justify-start mt-4">
                        <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded">Register Patient</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PatientRegister;
