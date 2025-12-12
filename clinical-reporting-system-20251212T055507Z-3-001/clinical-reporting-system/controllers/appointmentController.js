const Appointment = require('../models/Appointment');
const mongoose = require('mongoose');
console.log('Loading timeUtils...');
const timeUtils = require('../utils/timeUtils');
console.log('timeUtils loaded:', Object.keys(timeUtils));

const { toMinutes, rangesOverlap } = timeUtils;
console.log('toMinutes is a function:', typeof toMinutes === 'function');

const SLOT_MINUTES = Number(process.env.SLOT_DURATION_MINUTES || 10);

async function findNextAvailable(doctorId, requestedStart) {
  console.log('findNextAvailable called with:', { doctorId, requestedStart });
  const dayStart = new Date(requestedStart);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart); dayEnd.setHours(23, 59, 59, 999);

  console.log('Searching for existing appointments...');
  console.log('doctorId:', doctorId);
  console.log('dayStart:', dayStart);
  console.log('dayEnd:', dayEnd);

  // Convert string ID to ObjectId
  const doctorObjectId = new mongoose.Types.ObjectId(doctorId);
  console.log('Converted doctorId to ObjectId:', doctorObjectId);

  const existing = await Appointment.find({
    doctorId: doctorObjectId,
    appointmentDate: { $gte: dayStart, $lte: dayEnd },
    status: { $ne: 'cancelled' }
  }).sort({ appointmentDate: 1 });

  console.log('Found existing appointments:', existing.length);

  let start = new Date(requestedStart);
  let end = new Date(start.getTime() + SLOT_MINUTES * 60000);

  while (true) {
    console.log('Checking for conflicts...');
    const sMin = toMinutes(start);
    const eMin = toMinutes(end);
    console.log('Converted times to minutes:', { sMin, eMin });

    let conflict = false;
    for (let ap of existing) {
      console.log('Checking appointment:', ap._id);
      const exS = toMinutes(new Date(ap.appointmentDate));
      const exE = toMinutes(new Date(ap.appointmentEnd));
      console.log('Existing appointment minutes:', { exS, exE });
      if (rangesOverlap(sMin, eMin, exS, exE)) {
        console.log('Conflict found!');
        conflict = true;
        break;
      }
    }
    if (!conflict) return { start, end };
    start = new Date(end.getTime());
    end = new Date(start.getTime() + SLOT_MINUTES * 60000);
  }
}

exports.create = async (req, res, next) => {
  try {
    console.log('Request body:', req.body);
    const { patientId, doctorId, appointmentDate, startTime, createdBy, reason } = req.body;

    // Validate required fields
    if (!patientId || !doctorId || !appointmentDate) {
      console.log('Missing required fields');
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Convert string IDs to ObjectId
    let patientObjectId, doctorObjectId;
    try {
      patientObjectId = new mongoose.Types.ObjectId(patientId);
      doctorObjectId = new mongoose.Types.ObjectId(doctorId);
      console.log('Converted IDs:', { patientObjectId, doctorObjectId });
    } catch (err) {
      console.error('Error converting IDs to ObjectId:', err);
      return res.status(400).json({ message: 'Invalid ID format' });
    }

    // Parse appointment date
    let requested;
    try {
      if (startTime && typeof startTime === 'string') {
        // If startTime is provided, combine with appointmentDate
        const dateStr = typeof appointmentDate === 'string' ? appointmentDate : appointmentDate.toISOString().split('T')[0];
        const [hours, minutes] = startTime.split(':').map(Number);
        requested = new Date(dateStr);
        requested.setHours(hours, minutes, 0, 0);
      } else {
        // If no startTime, use the appointmentDate as is
        requested = new Date(appointmentDate);
      }

      if (isNaN(requested.getTime())) {
        throw new Error('Invalid date');
      }

      console.log('Processed appointment date:', requested);
    } catch (err) {
      console.error('Error parsing date:', err);
      return res.status(400).json({ message: 'Invalid date format. Please use YYYY-MM-DD for date and HH:MM for time.' });
    }

    const { start, end } = await findNextAvailable(doctorId, requested);

    console.log('Creating appointment with:', {
      patientId: patientObjectId,
      doctorId: doctorObjectId,
      start,
      end
    });

    // Create the appointment with direct ID assignment
    const appointmentData = {
      patientId: patientObjectId,
      doctorId: doctorObjectId,
      appointmentDate: start,
      appointmentEnd: end,
      reason: reason || '',
      createdBy: createdBy || 'patient',
      status: 'scheduled'
    };

    console.log('Appointment data to save:', appointmentData);

    const ap = new Appointment(appointmentData);
    const savedAppointment = await ap.save();

    // Convert to plain object and ensure IDs are included
    const result = savedAppointment.toObject();

    // Make sure IDs are included in the response
    result.patientId = result.patientId ? result.patientId.toString() : null;
    result.doctorId = result.doctorId ? result.doctorId.toString() : null;

    // If you want to include patient/doctor details, fetch them
    const [patient, doctor] = await Promise.all([
      mongoose.model('User').findById(result.patientId, 'name email contact'),
      mongoose.model('User').findById(result.doctorId, 'name email specialization')
    ]);

    result.patient = patient || null;
    result.doctor = doctor || null;

    console.log('Appointment created successfully:', result);

    res.status(201).json({
      message: 'Appointment created successfully',
      appointment: result
    });
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const { doctorId, patientId, status } = req.query;
    const q = {};
    if (doctorId) q.doctorId = new mongoose.Types.ObjectId(doctorId);
    if (patientId) q.patientId = new mongoose.Types.ObjectId(patientId);
    if (status) q.status = status;

    console.log('Fetching appointments with query:', q);

    // Get all appointments with raw IDs
    const appointments = await Appointment.find(q)
      .sort({ appointmentDate: -1 })
      .lean();

    console.log('Found appointments:', appointments.length);

    // Get unique doctor and patient profile IDs
    const doctorProfileIds = [...new Set(appointments.map(a => a.doctorId?.toString()).filter(Boolean))];
    const patientProfileIds = [...new Set(appointments.map(a => a.patientId?.toString()).filter(Boolean))];

    // Fetch Doctor and Patient profiles
    const [doctors, patients] = await Promise.all([
      mongoose.model('Doctor').find({ _id: { $in: doctorProfileIds } }).lean(),
      mongoose.model('Patient').find({ _id: { $in: patientProfileIds } }).lean()
    ]);

    // Create maps of profile ID to userId
    const doctorUserIdMap = doctors.reduce((acc, doc) => {
      acc[doc._id.toString()] = doc.userId?.toString();
      return acc;
    }, {});

    const patientUserIdMap = patients.reduce((acc, pat) => {
      acc[pat._id.toString()] = pat.userId?.toString();
      return acc;
    }, {});

    // Get all unique user IDs
    const userIds = [...new Set([
      ...Object.values(doctorUserIdMap),
      ...Object.values(patientUserIdMap)
    ].filter(Boolean))];

    console.log('Fetching user details for IDs:', userIds);

    // Fetch all users in one query
    const users = await mongoose.model('User').find(
      { _id: { $in: userIds } },
      'name email contact role'
    );

    // Create a map of user ID to user data
    const userMap = users.reduce((acc, user) => {
      acc[user._id.toString()] = user.toObject();
      return acc;
    }, {});

    // Attach user data to appointments
    const result = appointments.map(appt => {
      const doctorUserId = doctorUserIdMap[appt.doctorId?.toString()];
      const patientUserId = patientUserIdMap[appt.patientId?.toString()];

      return {
        ...appt,
        patientId: appt.patientId?.toString(),
        doctorId: appt.doctorId?.toString(),
        patient: patientUserId ? userMap[patientUserId] || null : null,
        doctor: doctorUserId ? userMap[doctorUserId] || null : null
      };
    });

    console.log('Returning', result.length, 'appointments with user data');
    res.json(result);
  } catch (err) {
    console.error('Error in getAll appointments:', err);
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['scheduled', 'completed', 'cancelled', 'arrived', 'no-show'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // convert ids to string to match earlier shape
    const normalized = {
      ...updated,
      _id: updated._id?.toString(),
      patientId: updated.patientId?.toString(),
      doctorId: updated.doctorId?.toString(),
    };

    const userIds = [normalized.patientId, normalized.doctorId].filter(Boolean);
    if (userIds.length) {
      const users = await mongoose.model('User').find(
        { _id: { $in: userIds } },
        'name email contact role specialization'
      );
      const map = users.reduce((acc, u) => {
        acc[u._id.toString()] = u.toObject();
        return acc;
      }, {});
      normalized.patient = normalized.patientId ? map[normalized.patientId] : null;
      normalized.doctor = normalized.doctorId ? map[normalized.doctorId] : null;
    }

    res.json(normalized);
  } catch (err) { next(err); }
};
