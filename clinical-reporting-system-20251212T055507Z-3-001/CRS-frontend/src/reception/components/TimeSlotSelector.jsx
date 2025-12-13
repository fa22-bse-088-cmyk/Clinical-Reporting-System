import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import '../styles/TimeSlotSelector.css';

const TimeSlotSelector = ({ onSelect, doctorId, date }) => {
    const [selected, setSelected] = useState(null);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        console.log('TimeSlotSelector - doctorId:', doctorId, 'date:', date);
        if (doctorId && date) {
            loadSlots();
        } else {
            console.log('Missing doctorId or date, not loading slots');
        }
    }, [doctorId, date]);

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

    const loadSlots = async () => {
        try {
            setLoading(true);

            // Fetch doctor details
            const doctorRes = await api.get(`/doctors/${doctorId}`);
            const doctor = doctorRes.data;

            // Generate slots based on doctor's working hours
            const slots = generateTimeSlots(doctor.startTime, doctor.endTime);
            setAvailableSlots(slots);

            // Fetch booked appointments
            const appointmentsRes = await api.get(`/appointments?doctorId=${doctorId}&date=${date}`);
            const appointments = appointmentsRes.data || [];

            // Extract booked time slots
            const booked = appointments
                .filter(apt => apt.status !== 'Cancelled')
                .map(apt => apt.startTime);
            setBookedSlots(booked);
        } catch (err) {
            console.error('Failed to load slots:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (slot) => {
        if (!bookedSlots.includes(slot.time)) {
            setSelected(slot.time);
            onSelect(slot.time);
        }
    };

    if (loading) {
        return <div className="time-slot-selector"><p>Loading slots...</p></div>;
    }

    if (availableSlots.length === 0) {
        return (
            <div className="time-slot-selector">
                <label className="label">Available Slots</label>
                <p className="text-gray-500 text-sm">No slots available. Doctor may not have set working hours.</p>
            </div>
        );
    }

    return (
        <div className="time-slot-selector">
            <label className="label">Available Slots</label>
            <div className="slots-grid">
                {availableSlots.map(slot => {
                    const isBooked = bookedSlots.includes(slot.time);
                    const isSelected = selected === slot.time;

                    return (
                        <button
                            key={slot.time}
                            type="button"
                            className={`slot-btn ${isBooked ? 'booked' : ''} ${isSelected ? 'active' : ''}`}
                            onClick={() => handleSelect(slot)}
                            disabled={isBooked}
                        >
                            {slot.label}
                            {isBooked && <span className="booked-label">BOOKED</span>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default TimeSlotSelector;
