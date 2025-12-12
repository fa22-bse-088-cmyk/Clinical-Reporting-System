const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

exports.create = async (req, res, next) => {
  try {
    const { patientId, doctorId, medications = [], instructions = '', notes = '' } = req.body;
    if (!patientId || !doctorId) {
      return res.status(400).json({ message: 'patientId and doctorId are required' });
    }

    // ensure patient/doctor exist
    const [patient, doctor] = await Promise.all([
      Patient.findById(patientId),
      Doctor.findById(doctorId)
    ]);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const presc = new Prescription({
      patientId,
      doctorId,
      medications,
      instructions,
      notes
    });
    await presc.save();
    res.status(201).json(presc);
  } catch (err) { next(err); }
};

exports.getAll = async (req, res, next) => {
  try {
    const { patientId, doctorId } = req.query;
    const q = {};
    if (patientId) q.patientId = patientId;
    if (doctorId) q.doctorId = doctorId;
    const list = await Prescription.find(q)
      .populate('patientId','name')
      .populate('doctorId','name specialization')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { next(err); }
};

exports.getByPatient = async (req, res, next) => {
  try {
    const list = await Prescription.find({ patientId: req.params.patientId })
      .populate('doctorId','name specialization')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { next(err); }
};

exports.getByDoctor = async (req, res, next) => {
  try {
    const list = await Prescription.find({ doctorId: req.params.doctorId })
      .populate('patientId','name')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { next(err); }
};

