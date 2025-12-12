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
                    const upcoming = appointments.filter(a => new Date(a.appointmentDate || a.date) >= now && a.status !== 'Cancelled').length;

                    // Pending Reports (Not completed)
                    // Lab Api typically returns completed ones for patient view, but let's see if we can get pending
                    // Actually fetchMyLabReports in patientApi filters for 'completed' by default in my implementation.
                    // Let's assume for dashboard we might want to know available reports count.
                    // Or if we change api to return all, we can filter. 
                    // Let's stick to "Available Reports" count for now, or "Recent Prescriptions" if we had that.
                    // User asked for "Real time data". 
                    // Let's show "Upcoming Appointments" and "Available Reports".

                    const availableReports = reports.length;

                    setStats({
                        upcomingAppointments: upcoming,
                        availableReports: availableReports
                    });
                }
            } catch (error) {
                console.error("Failed to load patient stats", error);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, [user]);

    return (
        <div>
            <h1 className="text-2xl mb-4">Patient Dashboard</h1>
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Upcoming Appointments</h3>
                    <p className="text-2xl mt-2 font-bold">{loading ? '-' : stats.upcomingAppointments}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Available Lab Reports</h3>
                    <p className="text-2xl mt-2 font-bold">{loading ? '-' : stats.availableReports}</p>
                </div>
            </div>
        </div>
    );
};

export default PatientDashboard;
