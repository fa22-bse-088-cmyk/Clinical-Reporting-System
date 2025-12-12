const Report = require('../models/Report');
const TestTemplate = require('../models/TestTemplate');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Notification = require('../models/Notification');
const path = require('path');

exports.createFromTemplate = async (req, res, next) => {
  try {
    // expects JSON body:
    // { patientId, doctorId, templateId, values: [{name, value}], notes }
    const { patientId, doctorId, templateId, values = [], notes } = req.body;
    if (!patientId || !templateId) return res.status(400).json({ message: 'patientId and templateId required' });

    const template = await TestTemplate.findById(templateId);
    if (!template) return res.status(404).json({ message: 'Template not found' });

    const patient = await Patient.findById(patientId).populate('userId', 'name email');
    const patientInfo = { 
      name: patient?.userId?.name || 'Unknown', 
      age: patient?.dateOfBirth ? Math.floor((Date.now() - new Date(patient.dateOfBirth)) / (365*24*60*60*1000)) : null, 
      gender: patient?.gender || 'Not specified', 
      patientId 
    };

    const reportData = {
      patientId,
      doctorId,
      templateId,
      testName: template.testName,
      values,
      notes,
      patientInfo,
      status: 'completed',
      files: []
    };

    const report = new Report(reportData);
    await report.save();

    // Populate the report with user details for the response
    const populatedReport = await Report.findById(report._id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email')
      .populate('templateId', 'testName description');

    // Send notifications
    const notifs = [];
    if (patient?.userId) {
      notifs.push({
        userId: patient.userId._id,
        title: 'Report Ready',
        body: `${template.testName} report is ready.`
      });
    }
    
    if (doctorId) {
      const doctor = await Doctor.findById(doctorId).populate('userId', 'name email');
      if (doctor?.userId) {
        notifs.push({
          userId: doctor.userId._id,
          title: 'New Report',
          body: `New ${template.testName} report for ${patientInfo.name} has been created.`
        });
      }
    }

    if (notifs.length > 0) {
      await Notification.insertMany(notifs);
    }

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: populatedReport
    });
  } catch (err) {
    console.error('Error creating report:', err);
    next(err);
  }
};

exports.uploadFileReport = async (req, res, next) => {
  try {
    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No files were uploaded' 
      });
    }

    const { patientId, doctorId, testName, notes } = req.body;
    
    if (!patientId) {
      return res.status(400).json({ 
        success: false, 
        message: 'patientId is required' 
      });
    }

    // Process uploaded files
    const files = req.files.map(file => ({
      filename: file.filename,
      originalname: file.originalname,
      path: '/' + path.join('uploads/reports', file.filename).replace(/\\/g, '/'),
      mimetype: file.mimetype,
      size: file.size
    }));

    // Create new report
    const report = new Report({
      patientId,
      doctorId: doctorId || null,
      testName: testName || 'Uploaded Report',
      notes: notes || '',
      files: files.map(f => f.path),
      status: 'uploaded'
    });

    await report.save();

    // Populate the report with user details for the response
    const populatedReport = await Report.findById(report._id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email');

    // Send notifications
    const notifs = [];
    try {
      const patient = await Patient.findById(patientId).populate('userId', 'name email');
      if (patient?.userId) {
        notifs.push({
          userId: patient.userId._id,
          title: 'Report Uploaded',
          body: `New report "${report.testName}" has been uploaded.`
        });
      }

      if (doctorId) {
        const doctor = await Doctor.findById(doctorId).populate('userId', 'name email');
        if (doctor?.userId) {
          notifs.push({
            userId: doctor.userId._id,
            title: 'New Report Uploaded',
            body: `New report "${report.testName}" for ${patient?.userId?.name || 'patient'} has been uploaded.`
          });
        }
      }

      if (notifs.length > 0) {
        await Notification.insertMany(notifs);
      }
    } catch (notifError) {
      console.error('Error sending notifications:', notifError);
      // Don't fail the request if notifications fail
    }

    res.status(201).json({
      success: true,
      message: 'Report uploaded successfully',
      data: populatedReport
    });

  } catch (err) {
    console.error('Error uploading report:', err);
    next(err);
  }
};

exports.getByPatient = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const reports = await Report.find({ patientId })
      .populate('templateId', 'testName description')
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (err) {
    console.error('Error fetching patient reports:', err);
    next(err);
  }
};

exports.getByDoctor = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const reports = await Report.find({ doctorId })
      .populate('templateId', 'testName description')
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (err) {
    console.error('Error fetching doctor reports:', err);
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    const query = {};
    if (search) {
      query.$or = [
        { testName: { $regex: search, $options: 'i' } },
        { 'patientInfo.name': { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate('templateId', 'testName description')
        .populate('patientId', 'name email')
        .populate('doctorId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Report.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: reports.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: reports
    });
  } catch (err) {
    console.error('Error fetching all reports:', err);
    next(err);
  }
};
