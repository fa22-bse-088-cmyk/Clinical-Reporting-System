import React, { useState, useEffect } from 'react';
import { fetchAppointments, updateAppointmentStatus } from '../../services/receptionistApi';

const ReceptionistDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({ checkins: 0, pending: 0 });

    const loadTodayAppointments = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const data = await fetchAppointments({ date: today });
            setAppointments(data || []);

            // Calculate stats
            if (data) {
                const checkins = data.filter(a => a.status === 'arrived' || a.status === 'completed').length;
                const pending = data.filter(a => a.status === 'scheduled').length;
                setStats({ checkins, pending });
            }
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        }
    };

    useEffect(() => {
        loadTodayAppointments();
    }, []);

    const handleCheckIn = async (id) => {
        await updateAppointmentStatus(id, 'arrived');
        loadTodayAppointments();
    };

    const handleNoShow = async (id) => {
        if (window.confirm('Mark as No-show?')) {
            await updateAppointmentStatus(id, 'no-show');
            loadTodayAppointments();
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Receptionist Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Today's Check-ins</h3>
                    <p className="text-3xl font-bold mt-2 text-green-600">{stats.checkins}</p>
                </div>
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Pending Arrivals</h3>
                    <p className="text-3xl font-bold mt-2 text-orange-500">{stats.pending}</p>
                </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white rounded shadow overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="font-bold text-lg">Today's Schedule</h2>
                    <button onClick={loadTodayAppointments} className="text-sm text-blue-500 hover:underline">Refresh</button>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4">Time</th>
                            <th className="p-4">Patient</th>
                            <th className="p-4">Doctor</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {appointments.length === 0 ? (
                            <tr><td colSpan="5" className="p-4 text-center text-gray-500">No appointments for today</td></tr>
                        ) : (
                            appointments.map(appt => (
                                <tr key={appt._id} className="border-t hover:bg-gray-50">
                                    <td className="p-4 font-mono text-sm">
                                        {new Date(appt.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td className="p-4">
                                        <div className="font-medium">{appt.patient?.name || 'Unknown'}</div>
                                        <div className="text-xs text-gray-400">{appt.patient?.contact?.phone}</div>
                                    </td>
                                    <td className="p-4">{appt.doctor?.name || 'Unknown'}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${appt.status === 'arrived' ? 'bg-green-100 text-green-800' :
                                                appt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                    appt.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                                        appt.status === 'no-show' ? 'bg-gray-200 text-gray-600' :
                                                            'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {appt.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {appt.status === 'scheduled' && (
                                            <div className="flex gap-2">
                                                <button onClick={() => handleCheckIn(appt._id)} className="text-green-600 hover:underline text-sm">Check-in</button>
                                                <button onClick={() => handleNoShow(appt._id)} className="text-red-500 hover:underline text-sm">No-show</button>
                                                <button onClick={() => window.print()} className="text-gray-500 hover:underline text-sm">Print</button>
                                            </div>
                                        )}
                                        {appt.status !== 'scheduled' && (
                                            <button onClick={() => window.print()} className="text-gray-500 hover:underline text-sm">Print Slip</button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReceptionistDashboard;
