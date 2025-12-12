const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dateOfBirth: Date,
  gender: String,
  bloodGroup: String,
  medicalHistory: [String]
}, { timestamps: true });

module.exports = mongoose.model('Patient', PatientSchema);
