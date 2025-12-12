const BackupLog = require('../models/BackupLog');
const fs = require('fs');
const path = require('path');

exports.create = async (req, res, next) => {
  try {
    // simple JSON dump of selected collections (for demo)
    const outfile = `backups/backup_${Date.now()}.json`;
    fs.mkdirSync(path.dirname(outfile), { recursive: true });
    // NOTE: implement real dump in production; here we'll create an empty file
    fs.writeFileSync(outfile, JSON.stringify({ createdAt: new Date() }));
    const b = await BackupLog.create({ file: outfile, notes: 'manual backup' });
    res.status(201).json(b);
  } catch (err) { next(err); }
};

exports.list = async (req, res, next) => {
  try {
    const list = await BackupLog.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { next(err); }
};
