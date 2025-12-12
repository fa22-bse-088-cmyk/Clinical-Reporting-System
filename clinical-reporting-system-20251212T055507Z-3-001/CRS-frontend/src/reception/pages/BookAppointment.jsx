import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentForm from '../components/AppointmentForm';
import { bookAppointment, fetchPatients } from '../../services/receptionApi';
import api from '../../config/api';
import '../styles/BookAppointment.css';

const BookAppointment = () => {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    useEffect(() => {
        fetchPatients().then(setPatients);
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        const res = await api.get('/doctors');
        const mapped = res.data.map(d => ({
            id: d._id || d.id,
            name: d.userId?.name || 'Doctor',
            specialization: d.specialization
        }));
        setDoctors(mapped);
    };

    const handleBook = async (data) => {
        await bookAppointment({
            ...data,
            patientId: data.patientId,
            doctorId: data.doctorId
        });
        alert('Appointment booked successfully!');
        navigate('/reception/appointments');
    };

    return (
        <div className="book-appt-page">
            <h1>Book New Appointment</h1>
            <AppointmentForm
                patients={patients}
                doctors={doctors}
                onSubmit={handleBook}
            />
        </div>
    );
};

export default BookAppointment;
