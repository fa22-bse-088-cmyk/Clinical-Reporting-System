const Patient = require('../models/Patient');

exports.create = async (req, res, next) => {
  try {
    const p = new Patient(req.body);
    await p.save();
    res.status(201).json(p);
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const filter = userId ? { userId } : {};
    const list = await Patient.find(filter).populate('userId', 'name email');
    res.json(list);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const p = await Patient.findById(req.params.id).populate('userId', 'name email contact');
    if (!p) return res.status(404).json({ message: 'Not found' });
    res.json(p);
  } catch (err) { next(err); }
};

exports.registerPatient = async (req, res, next) => {
  try {
    const { name, email, password, contact, dateOfBirth, gender, bloodGroup, medicalHistory } = req.body;

    // Check if user exists
    const existingUser = await require('../models/User').findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User with this email already exists' });

    // Create User
    const user = await require('../models/User').create({
      name,
      email,
      password, // hashed by pre-save
      contact,
      role: 'patient'
    });

    // Create Patient Profile
    const patient = await Patient.create({
      userId: user._id,
      dateOfBirth,
      gender,
      bloodGroup,
      medicalHistory
    });

    res.status(201).json({
      message: 'Patient registered successfully',
      user: { _id: user._id, name: user.name, email: user.email },
      patient
    });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { name, contact, ...patientData } = req.body;

    // Update Patient Profile
    let p = await Patient.findByIdAndUpdate(req.params.id, patientData, { new: true });
    if (!p) return res.status(404).json({ message: 'Patient not found' });

    // Update User Details if provided
    if (name || contact) {
      const User = require('../models/User');
      const updateData = {};
      if (name) updateData.name = name;
      if (contact) updateData.contact = contact;
      await User.findByIdAndUpdate(p.userId, updateData);
    }

    // Return updated data with populated user info
    p = await Patient.findById(p._id).populate('userId', 'name email contact');
    res.json(p);
  } catch (err) { next(err); }
};
