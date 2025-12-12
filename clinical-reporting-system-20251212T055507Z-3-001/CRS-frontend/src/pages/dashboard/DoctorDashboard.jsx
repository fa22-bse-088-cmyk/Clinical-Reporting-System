import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchDoctors, fetchDoctorAppointments, getLabTests } from '../../doctor/../services/doctorApi';

const DoctorDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        todayAppointments: 0,
        pendingReports: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            if (!user) return;
            try {
                // Get Doctor Profile
                const doctors = await fetchDoctors();
                const myProfile = doctors.find(d => d.userId._id === user.id || d.userId._id === user._id || d.userId === user.id);

                if (!myProfile) return;

                // Fetch data
                const [appointments, tests] = await Promise.all([
                    fetchDoctorAppointments(myProfile._id),
                    getLabTests({ doctorId: myProfile._id })
                ]);

                // Calculate Today's Appointments
                const today = new Date().toDateString();
                const todayCount = appointments.filter(appt =>
                    new Date(appt.date).toDateString() === today &&
                    appt.status !== 'Cancelled'
                ).length;

                // Calculate Pending Reports (tests that are not completed/verified)
                const pendingCount = tests.filter(test =>
                    !['completed', 'verified'].includes(test.status)
                ).length;

                setStats({
                    todayAppointments: todayCount,
                    pendingReports: pendingCount
                });
            } catch (error) {
                console.error("Failed to load dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, [user]);

    return (
        <div>
            <h1 className="text-2xl mb-4">Doctor Dashboard</h1>
            <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Today's Appointments</h3>
                    <p className="text-2xl mt-2 font-bold">{loading ? '-' : stats.todayAppointments}</p>
                </div>
                <div className="p-4 bg-white shadow rounded">
                    <h3 className="text-gray text-sm">Pending Reports</h3>
                    <p className="text-2xl mt-2 font-bold">{loading ? '-' : stats.pendingReports}</p>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
