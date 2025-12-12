import React, { useState, useEffect } from 'react';
import { fetchPatients } from '../../services/doctorApi';

const DoctorPatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await fetchPatients();
            setPatients(data || []);
        } catch (error) {
            console.error("Failed to load patients", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPatients = patients.filter(p =>
        p.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.userId?.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">My Patients</h1>
                <input
                    type="text"
                    placeholder="Search patients..."
                    className="border p-2 rounded w-64"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p>Loading...</p> : (
                    filteredPatients.length === 0 ? <p className="text-gray-500">No patients found.</p> :
                        filteredPatients.map(patient => (
                            <div key={patient._id} className="bg-white p-6 rounded shadow border hover:border-blue-400 transition-colors">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl">
                                        {patient.userId?.name?.charAt(0) || 'P'}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">{patient.userId?.name}</h3>
                                        <p className="text-sm text-gray-500">{patient.userId?.email}</p>
                                    </div>
                                </div>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Gender</span>
                                        <span>{patient.gender || '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Blood Group</span>
                                        <span>{patient.bloodGroup || '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">DOB</span>
                                        <span>{patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '-'}</span>
                                    </div>
                                    <div className="mt-4 pt-4 border-t">
                                        <p className="text-xs text-gray-500 mb-1">Medical History</p>
                                        <p className="text-gray-700">{patient.medicalHistory || 'None recorded.'}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                )}
            </div>
        </div>
    );
};

export default DoctorPatients;
