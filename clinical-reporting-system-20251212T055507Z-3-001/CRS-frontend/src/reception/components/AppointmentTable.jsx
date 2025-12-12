import React from 'react';
import '../styles/AppointmentTable.css';

const AppointmentTable = ({ appointments }) => {
    return (
        <div className="appt-table-wrapper">
            <table className="appt-table">
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {appointments.map(app => (
                        <tr key={app.id}>
                            <td>{app.time} <br /> <small>{app.date}</small></td>
                            <td>{app.patientName}</td>
                            <td>{app.doctorName}</td>
                            <td>
                                <span className={`status-badge status-${app.status.toLowerCase()}`}>
                                    {app.status}
                                </span>
                            </td>
                            <td>
                                <button className="btn btn-sm btn-secondary">Reschedule</button>
                            </td>
                        </tr>
                    ))}
                    {appointments.length === 0 && <tr><td colSpan="5" className="text-center">No appointments found.</td></tr>}
                </tbody>
            </table>
        </div>
    );
};

export default AppointmentTable;
