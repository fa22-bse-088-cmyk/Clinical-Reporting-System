const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  appointmentDate: { type: Date, required: true }, // start datetime
  appointmentEnd: { type: Date, required: true },
  reason: String,
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  createdBy: { type: String, enum: ['patient', 'reception', 'doctor', 'admin'], default: 'patient' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
