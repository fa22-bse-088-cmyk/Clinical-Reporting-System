import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyAppointments } from '../../services/patientApi';
import { fetchPatients, fetchDoctors } from '../../services/doctorApi';
import api from '../../config/api';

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
            const bookedSlots = existingAppointments
                .filter(appt => {
                    const apptDate = new Date(appt.appointmentDate).toDateString();
                    return apptDate === selectedDate && appt.status !== 'cancelled';
                })
                .map(appt => {
                    const time = new Date(appt.appointmentDate);
                    return time.getHours() * 60 + time.getMinutes();
                });

            const slots = [];
            for (let hour = 9; hour < 17; hour++) {
                for (let minute = 0; minute < 60; minute += 10) {
                    const totalMinutes = hour * 60 + minute;
                    const isBooked = bookedSlots.includes(totalMinutes);

                    slots.push({
                        time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
                        available: !isBooked
                    });
                }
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
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">My Appointments</h1>
                <button
                    onClick={() => setShowBookingForm(!showBookingForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-medium"
                >
                    {showBookingForm ? 'Cancel' : '+ Book Appointment'}
                </button>
            </div>

            {showBookingForm && (
                <div className="bg-white p-6 rounded shadow mb-6">
                    <h2 className="text-lg font-bold mb-4">Book New Appointment</h2>
                    <form onSubmit={handleBookAppointment} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Select Doctor *</label>
                                <select
                                    className="w-full border p-2 rounded"
                                    value={formData.doctorId}
                                    onChange={e => setFormData({ ...formData, doctorId: e.target.value, startTime: '' })}
                                    required
                                >
                                    <option value="">Choose a doctor...</option>
                                    {doctors.filter(d => d.userId).map(doc => (
                                        <option key={doc._id} value={doc._id}>
                                            {doc.userId.name} - {doc.specialization || 'General'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Date *</label>
                                <input
                                    type="date"
                                    className="w-full border p-2 rounded"
                                    value={formData.appointmentDate}
                                    onChange={e => setFormData({ ...formData, appointmentDate: e.target.value, startTime: '' })}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                        </div>

                        {formData.doctorId && formData.appointmentDate && (
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Available Time Slots *
                                    {loadingSlots && <span className="text-gray-500 ml-2">(Loading...)</span>}
                                </label>
                                <div className="grid grid-cols-4 md:grid-cols-6 gap-2 max-h-64 overflow-y-auto border p-3 rounded bg-gray-50">
                                    {availableSlots.map(slot => (
                                        <button
                                            key={slot.time}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, startTime: slot.time })}
                                            disabled={!slot.available}
                                            className={`p-2 rounded text-sm font-medium transition-colors ${formData.startTime === slot.time
                                                    ? 'bg-blue-600 text-white'
                                                    : slot.available
                                                        ? 'bg-white border border-gray-300 hover:border-blue-500 hover:bg-blue-50'
                                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed line-through'
                                                }`}
                                        >
                                            {slot.time}
                                        </button>
                                    ))}
                                </div>
                                {availableSlots.filter(s => s.available).length === 0 && !loadingSlots && (
                                    <p className="text-red-600 text-sm mt-2">No available slots for this date.</p>
                                )}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium mb-1">Reason for Visit *</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded"
                                placeholder="e.g., Regular checkup"
                                value={formData.reason}
                                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                required
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-4 border-t">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowBookingForm(false);
                                    setFormData({ doctorId: '', appointmentDate: '', startTime: '', reason: '' });
                                    setAvailableSlots([]);
                                }}
                                className="px-4 py-2 border rounded hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!formData.startTime}
                                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium disabled:bg-gray-300"
                            >
                                Confirm Booking
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded shadow overflow-hidden">
                {loading ? <div className="p-6">Loading...</div> : (
                    appointments.length === 0 ? <div className="p-6 text-gray-500">No appointments found.</div> :
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-4">Date & Time</th>
                                    <th className="p-4">Doctor</th>
                                    <th className="p-4">Reason</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map(appt => (
                                    <tr key={appt._id || appt.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">
                                            <div className="font-medium">{new Date(appt.appointmentDate || appt.date).toLocaleDateString()}</div>
                                            <div className="text-xs text-gray-500">
                                                {new Date(appt.appointmentDate || appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                        <td className="p-4 font-medium">{appt.doctor?.name || 'Unknown Doctor'}</td>
                                        <td className="p-4 text-gray-600">{appt.reason || '-'}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${(appt.status || '').toLowerCase() === 'completed' ? 'bg-green-100 text-green-800' :
                                                    (appt.status || '').toLowerCase() === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                        'bg-blue-100 text-blue-800'
                                                }`}>
                                                {appt.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                )}
            </div>
        </div>
    );
};

export default PatientAppointments;
