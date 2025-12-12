const mongoose = require('mongoose');

const MedicationSchema = new mongoose.Schema({
  name: String,
  dosage: String,
  frequency: String,
  duration: String,
});

const PrescriptionSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  notes: String,
  medications: [MedicationSchema],
  instructions: String,
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);

