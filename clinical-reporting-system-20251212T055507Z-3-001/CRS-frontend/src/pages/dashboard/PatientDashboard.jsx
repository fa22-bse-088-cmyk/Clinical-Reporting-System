import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMyAppointments, fetchMyLabReports } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';

const PatientDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        upcomingAppointments: 0,
        pendingReports: 0
    });
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            if (!user) return;
            try {
                // Find Patient Profile
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    const [appointments, reports] = await Promise.all([
                        fetchMyAppointments(myProfile._id),
                        fetchMyLabReports(myProfile._id)
                    ]);

                    // Upcoming Appointments
                    const now = new Date();
                    const upcomingList = appointments
                        .filter(a => new Date(a.appointmentDate || a.date) >= now && a.status !== 'Cancelled')
                        .sort((a, b) => new Date(a.appointmentDate || a.date) - new Date(b.appointmentDate || b.date));

                    const availableReports = reports.length;

                    setStats({
                        upcomingAppointments: upcomingList.length,
                        availableReports: availableReports
                    });
                    setRecentAppointments(upcomingList);
                }
            } catch (error) {
                console.error("Failed to load patient stats", error);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, [user]);

    const getTimeRemaining = (dateString) => {
        const total = Date.parse(dateString) - Date.parse(new Date());
        const seconds = Math.floor((total / 1000) % 60);
        const minutes = Math.floor((total / 1000 / 60) % 60);
        const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
        const days = Math.floor(total / (1000 * 60 * 60 * 24));

        if (total < 0) return "Started";

        let parts = [];
        if (days > 0) parts.push(`${days}d`);
        if (hours > 0) parts.push(`${hours}h`);
        if (minutes > 0) parts.push(`${minutes}m`);

        return parts.join(' ') || "< 1m";
    };

    return (
        <div>
            <h1 className="text-2xl mb-4">Patient Dashboard</h1>
            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-100">
                <p className="text-gray-700">
                    Welcome to your Patient Portal. Here you can view your upcoming appointments, access your medical history,
                    and download your lab test reports securely. We are committed to providing you with the best healthcare experience.
                </p>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Upcoming Appointments</h3>
                    <p className="text-2xl mt-2 font-bold">{loading ? '-' : stats.upcomingAppointments}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Available Lab Reports</h3>
                    <p className="text-2xl mt-2 font-bold">{loading ? '-' : stats.availableReports}</p>
                </div>
            </div>

            <div className="bg-white shadow rounded p-4">
                <h3 className="text-lg font-semibold mb-4">Upcoming Schedule</h3>
                {loading ? <p>Loading...</p> : (
                    recentAppointments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Remaining</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {recentAppointments.map((appt) => (
                                        <tr key={appt._id || appt.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {new Date(appt.appointmentDate || appt.date).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {appt.doctor?.name || appt.doctorName || 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4">
                                                {appt.reason || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800`}>
                                                    {appt.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap font-medium text-indigo-600">
                                                {getTimeRemaining(appt.appointmentDate || appt.date)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-4">No upcoming appointments.</p>
                    )
                )}
            </div>
        </div>
    );
};

export default PatientDashboard;
