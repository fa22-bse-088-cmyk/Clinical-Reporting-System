import React, { useState } from 'react';
import TimeSlotSelector from './TimeSlotSelector';
import '../styles/AppointmentForm.css';

const AppointmentForm = ({ patients, doctors, onSubmit }) => {
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        date: new Date().toISOString().split('T')[0],
        time: '',
        reason: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const patient = patients.find(p => (p.id || p._id) === formData.patientId);
        const doctor = doctors.find(d => (d.id || d._id) === formData.doctorId);

        onSubmit({
            ...formData,
            patientName: patient ? patient.name : 'Unknown',
            doctorName: doctor ? doctor.name : 'Unknown'
        });
    };

    return (
        <form className="appointment-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Select Patient</label>
                <select
                    className="form-control"
                    value={formData.patientId}
                    onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                    required
                >
                    <option value="">-- Choose Patient --</option>
                    {patients.map(p => {
                        const id = p.id || p._id;
                        return <option key={id} value={id}>{p.name} (ID: {id})</option>;
                    })}
                </select>
            </div>

            <div className="form-group">
                <label>Select Doctor</label>
                <select
                    className="form-control"
                    value={formData.doctorId}
                    onChange={e => setFormData({ ...formData, doctorId: e.target.value })}
                    required
                >
                    <option value="">-- Choose Doctor --</option>
                    {doctors.map(d => {
                        const id = d.id || d._id;
                        return <option key={id} value={id}>{d.name} ({d.specialization})</option>;
                    })}
                </select>
            </div>

            <div className="form-group">
                <label>Date</label>
                <input
                    type="date"
                    className="form-control"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    required
                />
            </div>

            {formData.doctorId && formData.date && (
                <TimeSlotSelector
                    doctorId={formData.doctorId}
                    date={formData.date}
                    onSelect={time => setFormData({ ...formData, time })}
                />
            )}

            <div className="form-group">
                <label>Reason for Visit</label>
                <input
                    className="form-control"
                    value={formData.reason}
                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                />
            </div>

            <button className="btn btn-primary w-full" disabled={!formData.time}>
                Confirm Booking
            </button>
        </form>
    );
};

export default AppointmentForm;
