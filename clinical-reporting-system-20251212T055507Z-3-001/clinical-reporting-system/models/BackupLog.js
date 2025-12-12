const mongoose = require('mongoose');

const BackupLogSchema = new mongoose.Schema({
  file: String,
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('BackupLog', BackupLogSchema);
