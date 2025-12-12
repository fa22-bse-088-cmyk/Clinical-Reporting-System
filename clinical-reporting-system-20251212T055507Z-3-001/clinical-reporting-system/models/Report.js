const mongoose = require('mongoose');

const ValueSchema = new mongoose.Schema({
  name: String,
  value: String
});

const ReportSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestTemplate' },
  testName: String,
  values: [ValueSchema],
  notes: String,
  files: [String],
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
