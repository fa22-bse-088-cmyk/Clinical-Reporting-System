const mongoose = require('mongoose');

const SlotSchema = new mongoose.Schema({
  date: String, // YYYY-MM-DD
  startTime: String, // "09:00"
  endTime: String
});

const DoctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: String,
  qualifications: String,
  bio: String,
  licenseNumber: String,
  experience: Number,
  startTime: String, // e.g. "09:00"
  endTime: String,   // e.g. "17:00"
  isAvailable: { type: Boolean, default: true },
  slots: [SlotSchema]
});

module.exports = mongoose.model('Doctor', DoctorSchema);
