import React, { useState, useEffect } from 'react';
import { fetchPatients, fetchDoctors, createAppointment } from '../../services/receptionistApi';

const AppointmentBooking = () => {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        appointmentDate: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        reason: ''
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [pList, dList] = await Promise.all([fetchPatients(), fetchDoctors()]);
                setPatients(pList || []);
                setDoctors(dList || []);
            } catch (err) {
                console.error("Failed to load data", err);
            }
        };
        loadData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createAppointment({
                ...formData,
                createdBy: 'reception'
            });
            alert('Appointment Booked Successfully');
            // Reset form or redirect
            setFormData({
                patientId: '',
                doctorId: '',
                appointmentDate: new Date().toISOString().split('T')[0],
                startTime: '09:00',
                reason: ''
            });
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Booking Failed');
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Book Appointment</h1>
            <div className="bg-white p-6 rounded-lg shadow w-full max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Patient</label>
                        <select
                            className="w-full border p-2 rounded"
                            value={formData.patientId}
                            onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                            required
                        >
                            <option value="">Select Patient</option>
                            {patients.filter(p => p.userId).map(p => (
                                <option key={p._id} value={p.userId._id}>{p.userId.name} ({p.userId.email})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Doctor</label>
                        <select
                            className="w-full border p-2 rounded"
                            value={formData.doctorId}
                            onChange={e => setFormData({ ...formData, doctorId: e.target.value })}
                            required
                        >
                            <option value="">Select Doctor</option>
                            {doctors.filter(d => d.userId).map(d => (
                                <option key={d._id} value={d.userId._id}>{d.userId.name} - {d.specialization}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium">Date</label>
                            <input
                                type="date"
                                className="w-full border p-2 rounded"
                                value={formData.appointmentDate}
                                onChange={e => setFormData({ ...formData, appointmentDate: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Time</label>
                            <input
                                type="time"
                                className="w-full border p-2 rounded"
                                value={formData.startTime}
                                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Reason</label>
                        <textarea
                            className="w-full border p-2 rounded"
                            value={formData.reason}
                            onChange={e => setFormData({ ...formData, reason: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-start mt-4">
                        <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded">Book Appointment</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AppointmentBooking;
