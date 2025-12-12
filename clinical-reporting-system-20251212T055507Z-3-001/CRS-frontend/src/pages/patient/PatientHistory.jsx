import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchMedicalHistory } from '../../services/patientApi';
import { fetchPatients } from '../../services/doctorApi';

const PatientHistory = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            try {
                const allPatients = await fetchPatients();
                const myProfile = allPatients.find(p => p.userId?._id === user.id || p.userId?._id === user._id || p.userId === user.id);

                if (myProfile) {
                    // We already have the profile data mostly, but let's confirm
                    setProfile(myProfile);
                }
            } catch (error) {
                console.error("Failed to load history", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    if (loading) return <div className="p-6">Loading...</div>;
    if (!profile) return <div className="p-6">Profile not found.</div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Medical History</h1>

            <div className="bg-white p-6 rounded shadow mb-6">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-2xl font-bold">
                        {user.name.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">{user.name}</h2>
                        <p className="text-gray-500">{user.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="font-bold text-gray-700 mb-2">Personal Details</h3>
                        <div className="space-y-2 text-sm">
                            <p className="flex justify-between border-b pb-1">
                                <span className="text-gray-500">Date of Birth</span>
                                <span>{profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : 'N/A'}</span>
                            </p>
                            <p className="flex justify-between border-b pb-1">
                                <span className="text-gray-500">Gender</span>
                                <span className="capitalize">{profile.gender || 'N/A'}</span>
                            </p>
                            <p className="flex justify-between border-b pb-1">
                                <span className="text-gray-500">Blood Group</span>
                                <span>{profile.bloodGroup || 'N/A'}</span>
                            </p>
                            <p className="flex justify-between border-b pb-1">
                                <span className="text-gray-500">Contact</span>
                                <span>{user.contact || 'N/A'}</span>
                            </p>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-bold text-gray-700 mb-2">Medical Profile</h3>
                        <div className="bg-gray-50 p-4 rounded h-full">
                            <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Known Conditions / History</h4>
                            <p className="text-gray-800 whitespace-pre-line">
                                {profile.medicalHistory || "No significant medical history recorded."}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Placeholder for timeline or past visits if we had that data structure */}
            <div className="bg-white p-6 rounded shadow">
                <h3 className="font-bold text-lg mb-4">Visit History</h3>
                <p className="text-gray-500 italic">No past visits recorded.</p>
            </div>
        </div>
    );
};

export default PatientHistory;
