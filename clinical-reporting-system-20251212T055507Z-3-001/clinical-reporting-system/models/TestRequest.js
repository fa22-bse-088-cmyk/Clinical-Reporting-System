const mongoose = require('mongoose');

const TestRequestSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestTemplate' },
  testName: String,
  priority: { type: String, enum: ['routine','urgent'], default: 'routine' },
  status: { type: String, enum: ['pending','in-progress','done'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('TestRequest', TestRequestSchema);
