import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { listAppointments, createAppointment } from '../../services/appointmentApi';
import api from '../../config/api';
import { fetchPatients } from '../../services/patientApi';
import './AppointmentPage.css';

const AppointmentPage = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [reason, setReason] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const load = async () => {
            const [apps, docs] = await Promise.all([
                listAppointments(),
                api.get('/doctors')
            ]);
            setAppointments(apps);
            setDoctors(docs.data);
            fetchPatients().then(setPatients);
        };
        load();
    }, []);

    useEffect(() => {
        if (user.role === 'patient' && user.patientProfileId) {
            setSelectedPatient(user.patientProfileId);
        }
    }, [user]);

    const handleBookAppointment = async (e) => {
        e.preventDefault();
        setMessage('');

        // Basic validation
        if (!selectedDoctor || !selectedDate || !selectedTime) {
            setMessage('Please fill all fields');
            return;
        }

        const patientId =
            selectedPatient ||
            user?.patientProfileId ||
            (user?.role === 'reception' ? null : null);

        if (!patientId) {
            setMessage('Select patient');
            return;
        }

        try {
            const payload = {
                patientId,
                doctorId: selectedDoctor,
                appointmentDate: selectedDate,
                startTime: selectedTime,
                reason
            };
            const created = await createAppointment(payload);
            setAppointments([created, ...appointments]);
            setMessage('Appointment booked successfully!');
        } catch (err) {
            setMessage(err.response?.data?.message || 'Booking failed');
        }
    };

    return (
        <div className="appointment-page">
            <h2 className="text-2xl mb-4">Appointment Management</h2>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white shadow rounded p-4">
                    <h3 className="text-xl mb-4">Book New Appointment</h3>
                    {message && <div className={`p-2 mb-2 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message}</div>}

                    <form onSubmit={handleBookAppointment}>
                        {(user.role === 'reception' || user.role === 'admin') && (
                            <div className="form-group">
                                <label className="form-label">Select Patient</label>
                                <select
                                    className="form-control"
                                    value={selectedPatient}
                                    onChange={(e) => setSelectedPatient(e.target.value)}
                                >
                                    <option value="">-- Choose Patient --</option>
                                    {patients.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Select Doctor</label>
                            <select
                                className="form-control"
                                value={selectedDoctor}
                                onChange={(e) => setSelectedDoctor(e.target.value)}
                            >
                                <option value="">-- Choose Doctor --</option>
                                {doctors.map(doc => (
                                    <option key={doc._id || doc.id} value={doc._id || doc.id}>{doc.userId?.name || doc.name} ({doc.specialization})</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Time</label>
                                <input
                                    type="time"
                                    className="form-control"
                                    value={selectedTime}
                                    onChange={(e) => setSelectedTime(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Reason</label>
                            <textarea
                                className="form-control"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary w-full">Book Appointment</button>
                    </form>
                </div>

                <div className="bg-white shadow rounded p-4">
                    <h3 className="text-xl mb-4">Scheduled Appointments</h3>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Date/Time</th>
                                <th>Doctor</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {appointments.map(app => {
                                const doctor = doctors.find(d => (d._id || d.id) === (app.doctorId?._id || app.doctorId));
                                return (
                                    <tr key={app._id || app.id}>
                                        <td>{new Date(app.appointmentDate || app.date).toLocaleDateString()} <br /><small className="text-gray">{app.time || ''}</small></td>
                                        <td>{doctor ? (doctor.userId?.name || doctor.name) : app.doctor?.name}</td>
                                        <td>
                                            <span className={`status-badge status-${app.status}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AppointmentPage;
