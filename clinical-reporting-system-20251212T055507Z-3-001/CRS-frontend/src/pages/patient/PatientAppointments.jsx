import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyAppointments } from '../../services/patientApi';
import { fetchPatients, fetchDoctors } from '../../services/doctorApi';
import api from '../../config/api';
import '../../patient/styles/PatientAppointments.css';

const PatientAppointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [formData, setFormData] = useState({
        doctorId: '',
        appointmentDate: '',
        startTime: '',
        reason: ''
    });

    useEffect(() => {
        loadData();
    }, [user]);

    useEffect(() => {
        if (formData.doctorId && formData.appointmentDate) {
            fetchAvailableSlots();
        } else {
            setAvailableSlots([]);
        }
    }, [formData.doctorId, formData.appointmentDate]);

    const loadData = async () => {
        if (!user) return;
        try {
            const allPatients = await fetchPatients();
            const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

            if (myProfile) {
                const [appointmentsData, doctorsData] = await Promise.all([
                    fetchMyAppointments(myProfile._id),
                    fetchDoctors()
                ]);
                setAppointments(appointmentsData);
                setDoctors(doctorsData);
            }
        } catch (error) {
            console.error("Failed to load appointments", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailableSlots = async () => {
        setLoadingSlots(true);
        try {
            const response = await api.get('/appointments', {
                params: { doctorId: formData.doctorId }
            });

            const existingAppointments = response.data;
            const selectedDate = new Date(formData.appointmentDate).toDateString();

            // Get booked slots
            const bookedSlots = existingAppointments
                .filter(appt => {
                    const apptDate = new Date(appt.appointmentDate).toDateString();
                    return apptDate === selectedDate && appt.status !== 'cancelled';
                })
                .map(appt => {
                    const time = new Date(appt.appointmentDate);
                    return time.getHours() * 60 + time.getMinutes();
                });

            // Get selected doctor's schedule
            const doctor = doctors.find(d => d._id === formData.doctorId);
            const startStr = doctor?.startTime || '09:00';
            const endStr = doctor?.endTime || '17:00';

            const [startH, startM] = startStr.split(':').map(Number);
            const [endH, endM] = endStr.split(':').map(Number);

            const startTotalMinutes = startH * 60 + startM;
            const endTotalMinutes = endH * 60 + endM;

            const slots = [];
            // Generate 30-minute slots
            for (let time = startTotalMinutes; time < endTotalMinutes; time += 30) {
                const hour = Math.floor(time / 60);
                const minute = time % 60;

                // Check if slot falls within doctor's working hours (strict check)
                if (time + 30 > endTotalMinutes) break;

                const isBooked = bookedSlots.some(bookedTime => {
                    // Check if booked time falls within this slot range (simple conflict check)
                    // Assuming all appointments are 30 mins for now, or match start times
                    return Math.abs(bookedTime - time) < 30;
                });

                slots.push({
                    time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
                    available: !isBooked
                });
            }

            setAvailableSlots(slots);
        } catch (error) {
            console.error("Failed to fetch available slots", error);
        } finally {
            setLoadingSlots(false);
        }
    };

    const handleBookAppointment = async (e) => {
        e.preventDefault();
        try {
            const allPatients = await fetchPatients();
            const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

            if (!myProfile) {
                alert("Patient profile not found");
                return;
            }

            await api.post('/appointments', {
                patientId: myProfile._id,
                doctorId: formData.doctorId,
                appointmentDate: formData.appointmentDate,
                startTime: formData.startTime,
                reason: formData.reason,
                createdBy: 'patient'
            });

            alert('Appointment booked successfully!');
            setShowBookingForm(false);
            setFormData({ doctorId: '', appointmentDate: '', startTime: '', reason: '' });
            setAvailableSlots([]);
            loadData();
        } catch (error) {
            console.error("Failed to book appointment", error);
            alert(error.response?.data?.message || "Failed to book appointment.");
        }
    };

    return (
        <div className="appointments-container">
            <div className="appointments-wrapper">
                <div className="page-header">
                    <h1 className="page-title">My Appointments</h1>
                    <button
                        onClick={() => setShowBookingForm(!showBookingForm)}
                        style={{ width: 'fit-content' }}
                        className={`btn-action btn-toggle ${showBookingForm ? 'btn-danger-soft' : 'btn-primary'}`}
                    >
                        <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{showBookingForm ? '×' : '+'}</span>
                        {showBookingForm ? 'Close Form' : 'Book New Appointment'}
                    </button>
                </div>

                {showBookingForm && (
                    <div className="booking-form-card">
                        <h2 className="form-title">Book New Appointment</h2>
                        <form onSubmit={handleBookAppointment}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">Select Doctor <span className="required-star">*</span></label>
                                    <select
                                        className="form-select"
                                        value={formData.doctorId}
                                        onChange={e => setFormData({ ...formData, doctorId: e.target.value, startTime: '' })}
                                        required
                                    >
                                        <option value="">Choose a doctor...</option>
                                        {doctors.filter(d => d.userId && d.isAvailable).map(doc => (
                                            <option key={doc._id} value={doc._id}>
                                                {doc.userId.name} - {doc.specialization || 'General'}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Date <span className="required-star">*</span></label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type="date"
                                            className="form-input"
                                            value={formData.appointmentDate}
                                            onChange={e => setFormData({ ...formData, appointmentDate: e.target.value, startTime: '' })}
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {formData.doctorId && formData.appointmentDate && (
                                <div className="form-group" style={{ marginTop: '1rem' }}>
                                    <label className="slots-label">
                                        Available Time Slots <span className="required-star">*</span>
                                        {loadingSlots && <span style={{ marginLeft: '8px', fontWeight: 'normal', color: '#6b7280' }}>(Loading...)</span>}
                                    </label>
                                    <div className="slots-grid">
                                        {availableSlots.map(slot => (
                                            <button
                                                key={slot.time}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, startTime: slot.time })}
                                                disabled={!slot.available}
                                                className={`slot-btn ${formData.startTime === slot.time ? 'active' : ''} ${!slot.available ? 'disabled' : ''}`}
                                            >
                                                {slot.time}
                                            </button>
                                        ))}
                                    </div>
                                    {availableSlots.filter(s => s.available).length === 0 && !loadingSlots && (
                                        <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.5rem' }}>No available slots for this date.</p>
                                    )}
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label">Reason for Visit <span className="required-star">*</span></label>
                                <textarea
                                    className="form-textarea"
                                    placeholder="Briefly describe your symptoms or reason for visit..."
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowBookingForm(false);
                                        setFormData({ doctorId: '', appointmentDate: '', startTime: '', reason: '' });
                                        setAvailableSlots([]);
                                    }}
                                    className="btn-action btn-outline"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!formData.startTime}
                                    className="btn-action btn-confirm"
                                >
                                    Confirm Booking
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="appointments-card">
                    {loading ? <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div> : (
                        appointments.length === 0 ? (
                            <div className="empty-state-box">
                                <span className="empty-icon">📅</span>
                                <p className="empty-text">No appointments found.</p>
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead className="table-header">
                                    <tr>
                                        <th>Date & Time</th>
                                        <th>Doctor</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map(appt => (
                                        <tr key={appt._id || appt.id} className="table-row">
                                            <td className="table-cell">
                                                <div style={{ fontWeight: 600 }}>{new Date(appt.appointmentDate || appt.date).toLocaleDateString()}</div>
                                                <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                                                    {new Date(appt.appointmentDate || appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </td>
                                            <td className="table-cell" style={{ fontWeight: 500 }}>{appt.doctor?.name || 'Unknown Doctor'}</td>
                                            <td className="table-cell" style={{ color: '#4b5563' }}>{appt.reason || '-'}</td>
                                            <td className="table-cell">
                                                <span className={`status-badge status-${(appt.status || 'booked').toLowerCase()}`}>
                                                    {appt.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientAppointments;
