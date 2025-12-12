const Doctor = require('../models/Doctor');

exports.create = async (req, res, next) => {
  try {
    const d = new Doctor(req.body);
    await d.save();
    res.status(201).json(d);
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const { specialization, isAvailable, userId } = req.query;
    const q = {};
    if (userId) q.userId = userId;
    if (specialization) q.specialization = new RegExp(specialization, 'i');
    if (isAvailable !== undefined) q.isAvailable = isAvailable === 'true';
    const docs = await Doctor.find(q).populate('userId','name email');
    res.json(docs);
  } catch (err) { next(err); }
};

exports.addSlot = async (req, res, next) => {
  try {
    const doc = await Doctor.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Doctor not found' });
    const { date, startTime, endTime } = req.body;
    doc.slots.push({ date, startTime, endTime });
    await doc.save();
    res.json(doc);
  } catch (err) { next(err); }
};
