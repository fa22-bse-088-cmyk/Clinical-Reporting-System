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
    const docs = await Doctor.find(q).populate('userId', 'name email contact');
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

exports.update = async (req, res, next) => {
  try {
    const {
      specialization, qualifications, bio, licenseNumber, experience, isAvailable,
      startTime, endTime,
      // User fields
      name, contact, email
    } = req.body;

    const doctor = await Doctor.findById(req.params.id).populate('userId');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Update Doctor Fields
    if (specialization) doctor.specialization = specialization;
    if (qualifications) doctor.qualifications = qualifications;
    if (bio) doctor.bio = bio;
    if (licenseNumber) doctor.licenseNumber = licenseNumber;
    if (experience) doctor.experience = experience;
    if (startTime) doctor.startTime = startTime;
    if (endTime) doctor.endTime = endTime;
    if (isAvailable !== undefined) doctor.isAvailable = isAvailable;

    await doctor.save();

    // Update User Fields
    if (name || contact || email) {
      const User = require('../models/User');
      const user = await User.findById(doctor.userId._id);
      if (user) {
        if (name) user.name = name;
        if (contact) user.contact = { ...user.contact, phone: contact };
        if (email) user.email = email;
        await user.save();
      }
    }

    res.json(doctor);
  } catch (err) { next(err); }
};
