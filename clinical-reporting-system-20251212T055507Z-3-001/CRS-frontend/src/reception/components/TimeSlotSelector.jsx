import React, { useState } from 'react';
import '../styles/TimeSlotSelector.css';

const TimeSlotSelector = ({ onSelect }) => {
    const [selected, setSelected] = useState(null);

    // Mock slots
    const slots = [
        '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
        '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM',
        '03:00 PM', '03:30 PM'
    ];

    const handleSelect = (slot) => {
        setSelected(slot);
        onSelect(slot);
    };

    return (
        <div className="time-slot-selector">
            <label className="label">Available Slots</label>
            <div className="slots-grid">
                {slots.map(slot => (
                    <button
                        key={slot}
                        type="button"
                        className={`slot-btn ${selected === slot ? 'active' : ''}`}
                        onClick={() => handleSelect(slot)}
                    >
                        {slot}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default TimeSlotSelector;
