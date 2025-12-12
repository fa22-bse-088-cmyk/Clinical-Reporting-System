const mongoose = require('mongoose');

const FieldSchema = new mongoose.Schema({
  name: String,
  unit: String,
  referenceRange: String
});

const TemplateSchema = new mongoose.Schema({
  testName: { type: String, required: true, unique: true },
  fields: [FieldSchema],
  includesPatientInfo: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('TestTemplate', TemplateSchema);
