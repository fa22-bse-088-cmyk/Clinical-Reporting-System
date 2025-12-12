import React, { useState } from 'react';
import '../styles/WorkingHoursForm.css';

const WorkingHoursForm = ({ doctor, onClose, onSave }) => {
    const [schedule, setSchedule] = useState({
        start: '09:00',
        end: '17:00',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    });

    const handleSave = () => {
        onSave(doctor.id, schedule);
        onClose();
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Schedule for {doctor.name}</h2>

                <div className="form-group">
                    <label className="form-label">Shift Start</label>
                    <input
                        type="time"
                        className="form-control"
                        value={schedule.start}
                        onChange={(e) => setSchedule({ ...schedule, start: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Shift End</label>
                    <input
                        type="time"
                        className="form-control"
                        value={schedule.end}
                        onChange={(e) => setSchedule({ ...schedule, end: e.target.value })}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Working Days</label>
                    <div className="days-grid">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                            <label key={day} className="day-checkbox">
                                <input
                                    type="checkbox"
                                    checked={schedule.days.includes(day)}
                                    onChange={(e) => {
                                        if (e.target.checked) setSchedule({ ...schedule, days: [...schedule.days, day] });
                                        else setSchedule({ ...schedule, days: schedule.days.filter(d => d !== day) });
                                    }}
                                />
                                {day}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                    <button className="btn btn-primary" onClick={handleSave}>Save Schedule</button>
                </div>
            </div>
        </div>
    );
};

export default WorkingHoursForm;
