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

// Virtual field to check if doctor is currently available based on time
DoctorSchema.virtual('isCurrentlyAvailable').get(function () {
  if (!this.startTime || !this.endTime || !this.isAvailable) return false;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [startHour, startMin] = this.startTime.split(':').map(Number);
  const [endHour, endMin] = this.endTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
});

// Instance method to check availability
DoctorSchema.methods.checkAvailability = function () {
  if (!this.startTime || !this.endTime || !this.isAvailable) return false;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [startHour, startMin] = this.startTime.split(':').map(Number);
  const [endHour, endMin] = this.endTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
};

// Ensure virtuals are included in JSON
DoctorSchema.set('toJSON', { virtuals: true });
DoctorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Doctor', DoctorSchema);
