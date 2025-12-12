const mongoose = require('mongoose');

const BackupSchema = new mongoose.Schema({
  createdAt: { type: Date, default: Date.now },
  file: String,
  notes: String
});

module.exports = mongoose.model('Backup', BackupSchema);
