import React, { useState, useEffect } from 'react';
import { fetchDoctors, fetchDoctorAppointments, updateAppointmentStatus } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';

import '../../doctor/styles/DoctorAppointments.css';

const DoctorAppointments = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [user]);

    const loadData = async () => {
        if (!user) return;
        try {
            setLoading(true);
            const doctors = await fetchDoctors();
            console.log('User:', user);
            console.log('Doctors:', doctors);

            const myProfile = doctors.find(d => {
                if (!d.userId) return false;
                const docUserId = d.userId._id || d.userId;
                const currentUserId = user._id || user.id;
                return docUserId?.toString() === currentUserId?.toString();
            });

            console.log('Found Profile:', myProfile);

            if (myProfile) {
                const data = await fetchDoctorAppointments(myProfile._id);
                setAppointments(data || []);
            }
        } catch (error) {
            console.error("Failed to load appointments", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await updateAppointmentStatus(id, newStatus);
            loadData();
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status");
        }
    };

    return (
        <div className="appointments-page">
            <div className="page-header">
                <h1 className="page-title">My Appointments</h1>
                <p className="text-gray-500">Manage your patient schedule and status.</p>
            </div>

            <div className="appointments-card">
                {loading ? <div className="loading-state">Loading schedule...</div> : (
                    appointments.length === 0 ? (
                        <div className="empty-state">
                            <p className="text-xl font-medium">No appointments found</p>
                            <p className="text-sm mt-1">Your schedule is clear for now.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="appointments-table">
                                <thead>
                                    <tr>
                                        <th>Date & Time</th>
                                        <th>Patient</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map(appt => (
                                        <tr key={appt.id}>
                                            <td>
                                                <div className="time-cell">
                                                    <span className="date-text">{new Date(appt.appointmentDate || appt.date).toLocaleDateString()}</span>
                                                    <span className="time-text">
                                                        {new Date(appt.appointmentDate || appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="patient-name">{appt.patient?.name || appt.patientName || 'Unknown'}</div>
                                            </td>
                                            <td>
                                                <span className="text-gray-600">{appt.reason || '-'}</span>
                                            </td>
                                            <td>
                                                <span className={`status-badge status-${appt.status?.toLowerCase()}`}>
                                                    {appt.status}
                                                </span>
                                            </td>
                                            <td>
                                                {appt.status !== 'Completed' && appt.status !== 'Cancelled' && (
                                                    <div className="action-buttons">
                                                        <button
                                                            onClick={() => handleStatusChange(appt.id, 'completed')}
                                                            className="btn-action btn-complete"
                                                        >
                                                            Complete
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(appt.id, 'cancelled')}
                                                            className="btn-action btn-cancel"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default DoctorAppointments;
