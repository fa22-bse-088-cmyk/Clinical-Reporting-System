import React, { useState } from 'react';
import '../styles/AppointmentTable.css';

const AppointmentTable = ({ appointments }) => {
    const [filter, setFilter] = useState('');

    const filtered = appointments.filter(app =>
        (app.doctorName || '').toLowerCase().includes(filter.toLowerCase()) ||
        (app.patientName || '').toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="appointment-table-wrapper">
            <div className="filters mb-4">
                <input
                    type="text"
                    placeholder="Filter by Doctor or Patient..."
                    className="form-control"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
            </div>
            <table className="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(app => (
                        <tr key={app._id || app.id}>
                            <td>#{app._id || app.id}</td>
                            <td>{app.patientName}</td>
                            <td>{app.doctorName}</td>
                            <td>{new Date(app.appointmentDate || app.date).toLocaleDateString()} <br /> <small>{app.time || ''}</small></td>
                            <td>
                                <span className={`status-badge status-${app.status}`}>
                                    {app.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AppointmentTable;
