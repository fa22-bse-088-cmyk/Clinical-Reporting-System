const TestRequest = require('../models/TestRequest');

exports.create = async (req, res, next) => {
  try {
    const tr = new TestRequest(req.body);
    await tr.save();
    res.status(201).json(tr);
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const requests = await TestRequest.find().lean();

    // Get unique patient and doctor profile IDs
    const patientProfileIds = [...new Set(requests.map(r => r.patientId?.toString()).filter(Boolean))];
    const doctorProfileIds = [...new Set(requests.map(r => r.doctorId?.toString()).filter(Boolean))];

    // Fetch Patient and Doctor profiles
    const [patients, doctors] = await Promise.all([
      mongoose.model('Patient').find({ _id: { $in: patientProfileIds } }).lean(),
      mongoose.model('Doctor').find({ _id: { $in: doctorProfileIds } }).lean()
    ]);

    // Create maps of profile ID to userId
    const patientUserIdMap = patients.reduce((acc, pat) => {
      acc[pat._id.toString()] = pat.userId?.toString();
      return acc;
    }, {});

    const doctorUserIdMap = doctors.reduce((acc, doc) => {
      acc[doc._id.toString()] = doc.userId?.toString();
      return acc;
    }, {});

    // Get all unique user IDs
    const userIds = [...new Set([
      ...Object.values(patientUserIdMap),
      ...Object.values(doctorUserIdMap)
    ].filter(Boolean))];

    // Fetch all users
    const users = await mongoose.model('User').find(
      { _id: { $in: userIds } },
      'name email contact role'
    );

    // Create user map
    const userMap = users.reduce((acc, user) => {
      acc[user._id.toString()] = user.toObject();
      return acc;
    }, {});

    // Attach user data to requests
    const result = requests.map(req => {
      const patientUserId = patientUserIdMap[req.patientId?.toString()];
      const doctorUserId = doctorUserIdMap[req.doctorId?.toString()];

      return {
        ...req,
        patientId: {
          _id: req.patientId,
          userId: patientUserId ? userMap[patientUserId] : null
        },
        doctorId: {
          _id: req.doctorId,
          userId: doctorUserId ? userMap[doctorUserId] : null
        }
      };
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const request = await TestRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    next(err);
  }
};
