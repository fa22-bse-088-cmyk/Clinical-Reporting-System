import React, { useState, useEffect } from 'react';
import { fetchPatients, fetchDoctors, createAppointment } from '../../services/receptionistApi';
import api from '../../config/api';

const AppointmentBooking = () => {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState('');
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        appointmentDate: new Date().toISOString().split('T')[0],
        startTime: '',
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

    // Generate time slots and fetch booked appointments when doctor/date changes
    useEffect(() => {
        if (formData.doctorId && formData.appointmentDate) {
            generateAndFetchSlots();
        } else {
            setAvailableSlots([]);
            setBookedSlots([]);
            setSelectedSlot('');
        }
    }, [formData.doctorId, formData.appointmentDate]);

    const generateTimeSlots = (startTime, endTime) => {
        const slots = [];
        if (!startTime || !endTime) return slots;

        const [startHour, startMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);

        let currentHour = startHour;
        let currentMin = startMin;

        while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
            const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
            const hour12 = currentHour % 12 || 12;
            const ampm = currentHour < 12 ? 'AM' : 'PM';
            const label = `${hour12}:${String(currentMin).padStart(2, '0')} ${ampm}`;

            slots.push({ time: timeStr, label });

            // Add 30 minutes
            currentMin += 30;
            if (currentMin >= 60) {
                currentMin = 0;
                currentHour += 1;
            }
        }

        return slots;
    };

    const generateAndFetchSlots = async () => {
        try {
            // Find selected doctor
            const selectedDoctor = doctors.find(d => d.userId?._id === formData.doctorId);
            if (!selectedDoctor) return;

            // Generate slots based on doctor's working hours
            const slots = generateTimeSlots(selectedDoctor.startTime, selectedDoctor.endTime);
            setAvailableSlots(slots);

            // Fetch booked appointments for this doctor and date
            const response = await api.get(`/appointments?doctorId=${selectedDoctor._id}&date=${formData.appointmentDate}`);
            const appointments = response.data || [];

            // Extract booked time slots
            const booked = appointments
                .filter(apt => apt.status !== 'Cancelled')
                .map(apt => apt.startTime);
            setBookedSlots(booked);
        } catch (err) {
            console.error('Failed to fetch slots:', err);
        }
    };

    const handleSlotSelect = (slot) => {
        if (!bookedSlots.includes(slot.time)) {
            setSelectedSlot(slot.time);
            setFormData({ ...formData, startTime: slot.time });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedSlot) {
            alert('Please select a time slot');
            return;
        }
        try {
            await createAppointment({
                ...formData,
                createdBy: 'reception'
            });
            alert('Appointment Booked Successfully');
            // Reset form
            setFormData({
                patientId: '',
                doctorId: '',
                appointmentDate: new Date().toISOString().split('T')[0],
                startTime: '',
                reason: ''
            });
            setSelectedSlot('');
            setAvailableSlots([]);
            setBookedSlots([]);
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
                    <div>
                        <label className="block text-sm font-medium mb-2">Date</label>
                        <input
                            type="date"
                            className="w-full border p-2 rounded"
                            value={formData.appointmentDate}
                            onChange={e => setFormData({ ...formData, appointmentDate: e.target.value })}
                            required
                        />
                    </div>

                    {/* Time Slots Section */}
                    {formData.doctorId && formData.appointmentDate && (
                        <div>
                            <label className="block text-sm font-medium mb-3">Select Time Slot</label>
                            {availableSlots.length === 0 ? (
                                <p className="text-gray-500 text-sm">No slots available. Doctor may not have set working hours.</p>
                            ) : (
                                <div className="grid grid-cols-3 gap-3">
                                    {availableSlots.map((slot) => {
                                        const isBooked = bookedSlots.includes(slot.time);
                                        const isSelected = selectedSlot === slot.time;

                                        return (
                                            <button
                                                key={slot.time}
                                                type="button"
                                                onClick={() => handleSlotSelect(slot)}
                                                disabled={isBooked}
                                                className={`
                                                    relative p-3 rounded-lg border-2 text-sm font-medium transition-all
                                                    ${isBooked
                                                        ? 'bg-red-50 border-red-300 text-red-400 cursor-not-allowed'
                                                        : isSelected
                                                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                                                            : 'bg-green-50 border-green-300 text-green-700 hover:border-green-500 hover:bg-green-100'
                                                    }
                                                `}
                                            >
                                                {slot.label}
                                                {isBooked && (
                                                    <span className="block text-xs mt-1 font-bold text-red-600">
                                                        BOOKED
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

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
