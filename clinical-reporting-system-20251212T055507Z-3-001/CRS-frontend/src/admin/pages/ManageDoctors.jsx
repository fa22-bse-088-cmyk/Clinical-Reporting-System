import React, { useEffect, useState } from 'react';
import DoctorForm from '../components/DoctorForm';
import WorkingHoursForm from '../components/WorkingHoursForm';
import api from '../../config/api';
import '../styles/ManageDoctors.css';

const ManageDoctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null); // For scheduling

    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        const res = await api.get('/doctors');
        const formatted = res.data.map(doc => ({
            id: doc._id || doc.id,
            name: doc.userId?.name || 'Doctor',
            email: doc.userId?.email,
            specialization: doc.specialization,
            experience: doc.experience,
            raw: doc
        }));
        setDoctors(formatted);
    };

    const handleAddDoctor = async (doctor) => {
        const userRes = await api.post('/users', {
            name: doctor.name,
            email: doctor.email,
            password: doctor.password || 'password',
            role: 'doctor'
        });
        const newUser = userRes.data?.user || userRes.data;
        const profileRes = await api.post('/doctors', {
            userId: newUser._id || newUser.id,
            specialization: doctor.specialization,
            experience: doctor.experience,
            isAvailable: true
        });

        setDoctors([
            ...doctors,
            {
                id: profileRes.data?._id || profileRes._id,
                name: newUser.name,
                email: newUser.email,
                specialization: profileRes.data?.specialization || profileRes.specialization,
                experience: profileRes.data?.experience || profileRes.experience,
                raw: profileRes.data || profileRes
            }
        ]);
    };

    const handleSaveSchedule = async (doctorId, schedule) => {
        const slotPayload = {
            date: schedule.date || new Date().toISOString().split('T')[0],
            startTime: schedule.start,
            endTime: schedule.end
        };
        await api.post(`/doctors/${doctorId}/slots`, slotPayload);
        await loadDoctors();
        alert('Schedule saved');
    };

    return (
        <div className="manage-doctors-page">
            <div className="header-actions">
                <h1>Manage Doctors</h1>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    + Add Doctor
                </button>
            </div>

            <div className="doctors-grid">
                {doctors.map(doc => (
                    <div key={doc.id} className="doctor-card bg-white shadow rounded p-4">
                        <h3 className="text-xl">{doc.name}</h3>
                        <p className="text-sm text-gray">{doc.specialization}</p>
                        <p className="text-sm">{doc.email}</p>
                        <div className="mt-4 flex gap-2">
                            <button className="btn btn-sm btn-secondary" onClick={() => setSelectedDoctor(doc)}>
                                Set Schedule
                            </button>
                        </div>
                    </div>
                ))}
                {doctors.length === 0 && <p>No doctors found.</p>}
            </div>

            {showAddModal && (
                <DoctorForm onClose={() => setShowAddModal(false)} onAdd={handleAddDoctor} />
            )}

            {selectedDoctor && (
                <WorkingHoursForm
                    doctor={selectedDoctor}
                    onClose={() => setSelectedDoctor(null)}
                    onSave={(schedule) => handleSaveSchedule(selectedDoctor.id, schedule)}
                />
            )}
        </div>
    );
};

export default ManageDoctors;
