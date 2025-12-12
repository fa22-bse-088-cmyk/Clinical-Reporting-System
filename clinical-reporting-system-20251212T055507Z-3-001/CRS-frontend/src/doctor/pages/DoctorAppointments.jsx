import React, { useState, useEffect } from 'react';
import { fetchDoctors, fetchDoctorAppointments, updateAppointmentStatus } from '../../services/doctorApi';
import { useAuth } from '../../context/AuthContext';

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
            // Fetch doctor profile
            const doctors = await fetchDoctors();
            const myProfile = doctors.find(d => d.userId?._id === user.id || d.userId?._id === user._id || d.userId === user.id);

            if (myProfile) {
                console.log('Doctor profile found:', myProfile);
                const data = await fetchDoctorAppointments(myProfile._id);
                console.log('Fetched appointments:', data);
                setAppointments(data || []);
            } else {
                console.log('Doctor profile not found for user:', user);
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
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">My Appointments</h1>

            <div className="bg-white rounded shadow text-sm">
                {loading ? <div className="p-6 text-center">Loading...</div> : (
                    appointments.length === 0 ? <div className="p-6 text-center text-gray-500">No appointments found.</div> :
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-4">Date & Time</th>
                                    <th className="p-4">Patient</th>
                                    <th className="p-4">Reason</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map(appt => (
                                    <tr key={appt.id} className="border-b hover:bg-gray-50">
                                        <td className="p-4">
                                            <div className="font-medium">{new Date(appt.appointmentDate || appt.date).toLocaleDateString()}</div>
                                            <div className="text-gray-500 text-xs">
                                                {new Date(appt.appointmentDate || appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                        <td className="p-4 font-medium">{appt.patient?.name || appt.patientName || 'Unknown Patient'}</td>
                                        <td className="p-4 text-gray-600">{appt.reason || '-'}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs uppercase font-bold ${appt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                                appt.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                                                    'bg-blue-100 text-blue-800'
                                                }`}>
                                                {appt.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            {appt.status !== 'Completed' && appt.status !== 'Cancelled' && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleStatusChange(appt.id, 'completed')}
                                                        className="text-green-600 hover:text-green-800 text-xs font-bold border border-green-200 px-2 py-1 rounded"
                                                    >
                                                        Complete
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusChange(appt.id, 'cancelled')}
                                                        className="text-red-600 hover:text-red-800 text-xs font-bold border border-red-200 px-2 py-1 rounded"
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
                )}
            </div>
        </div>
    );
};

export default DoctorAppointments;
