const LabTest = require('../models/LabTest');
const TestRequest = require('../models/TestRequest');
const TestTemplate = require('../models/TestTemplate');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');

// Create a new lab test
const createLabTest = async (req, res, next) => {
  try {
    const { testRequestId, patientId, doctorId, testName, results, notes, status, testDate } = req.body;

    let labTestData = {
      results,
      notes,
      status: status || 'pending',
      testDate: testDate || new Date()
    };

    // If testRequestId is provided, use test request workflow
    if (testRequestId) {
      const testRequest = await TestRequest.findById(testRequestId)
        .populate('patientId doctorId templateId');

      if (!testRequest) {
        return res.status(404).json({ message: 'Test request not found' });
      }

      labTestData = {
        ...labTestData,
        testRequestId: testRequest._id,
        patientId: testRequest.patientId,
        doctorId: testRequest.doctorId,
        labTechnicianId: req.user?._id,
        testName: testRequest.testName || (testRequest.templateId ? testRequest.templateId.testName : 'Untitled Test'),
        testTemplateId: testRequest.templateId
      };

      // Update the test request status
      testRequest.status = 'in-progress';
      await testRequest.save();
    } else {
      // Direct creation without test request
      if (!patientId || !doctorId || !testName) {
        return res.status(400).json({ message: 'patientId, doctorId, and testName are required' });
      }

      labTestData = {
        ...labTestData,
        patientId,
        doctorId,
        testName,
        labTechnicianId: req.user?._id
      };
    }

    const labTest = new LabTest(labTestData);
    await labTest.save();

    res.status(201).json(labTest);
  } catch (err) {
    next(err);
  }
};

// Get all lab tests with filtering options
const getAllLabTests = async (req, res, next) => {
  try {
    const { patientId, doctorId, status, startDate, endDate, testName } = req.query;
    const query = {};

    if (patientId) query.patientId = patientId;
    if (doctorId) query.doctorId = doctorId;
    if (status) query.status = status;
    if (testName) query.testName = new RegExp(testName, 'i');

    // Date range filtering
    if (startDate || endDate) {
      query.testDate = {};
      if (startDate) query.testDate.$gte = new Date(startDate);
      if (endDate) query.testDate.$lte = new Date(endDate);
    }

    // For lab technicians, only show their tests unless they have admin access
    if (req.user?.role === 'lab') {
      query.labTechnicianId = req.user._id;
    }

    const labTests = await LabTest.find(query).lean().sort({ createdAt: -1 });

    // Get unique patient and doctor profile IDs
    const patientProfileIds = [...new Set(labTests.map(t => t.patientId?.toString()).filter(Boolean))];
    const doctorProfileIds = [...new Set(labTests.map(t => t.doctorId?.toString()).filter(Boolean))];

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

    // Attach user data to lab tests
    const result = labTests.map(test => {
      const patientUserId = patientUserIdMap[test.patientId?.toString()];
      const doctorUserId = doctorUserIdMap[test.doctorId?.toString()];

      return {
        ...test,
        patientId: {
          _id: test.patientId,
          userId: patientUserId ? userMap[patientUserId] : null
        },
        doctorId: {
          _id: test.doctorId,
          userId: doctorUserId ? userMap[doctorUserId] : null
        }
      };
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
};

// Get a single lab test by ID
const getLabTestById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const labTest = await LabTest.findById(id)
      .populate({
        path: 'patientId',
        select: 'userId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate({
        path: 'doctorId',
        select: 'userId specialization',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .populate('labTechnicianId', 'name')
      .populate('verifiedBy', 'name');

    if (!labTest) {
      return res.status(404).json({ message: 'Lab test not found' });
    }

    // Check permissions
    if (
      req.user.role === 'lab' &&
      labTest.labTechnicianId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to view this test' });
    }

    // Transform the response to have user names at the top level
    const response = labTest.toObject();
    if (response.patientId?.userId) {
      response.patientId.name = response.patientId.userId.name;
      response.patientId.email = response.patientId.userId.email;
    }
    if (response.doctorId?.userId) {
      response.doctorId.name = response.doctorId.userId.name;
      response.doctorId.email = response.doctorId.userId.email;
    }

    res.json(response);
  } catch (err) {
    next(err);
  }
};

// Update a lab test
const updateLabTest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { results, notes, status, rejectionReason } = req.body;

    const updates = {};
    if (results) updates.results = results;
    if (notes !== undefined) updates.notes = notes;
    if (status) updates.status = status;
    if (rejectionReason) updates.rejectionReason = rejectionReason;

    // If status is being updated to 'verified', set verifiedBy and verifiedAt
    if (status === 'verified') {
      updates.verifiedBy = req.user._id;
      updates.verifiedAt = new Date();
    }

    const labTest = await LabTest.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('patientId', 'name dateOfBirth gender')
      .populate('doctorId', 'name specialization');

    if (!labTest) {
      return res.status(404).json({ message: 'Lab test not found' });
    }

    res.json(labTest);
  } catch (err) {
    next(err);
  }
};

// Delete a lab test (admin only)
const deleteLabTest = async (req, res, next) => {
  try {
    const { id } = req.params;

    const labTest = await LabTest.findByIdAndDelete(id);

    if (!labTest) {
      return res.status(404).json({ message: 'Lab test not found' });
    }

    res.json({ message: 'Lab test deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Get test results for a patient
const getPatientTestResults = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    // Verify the requesting user has access to this patient's data
    if (req.user.role === 'patient' && req.user.patientId.toString() !== patientId) {
      return res.status(403).json({ message: 'Not authorized to access these test results' });
    }

    const tests = await LabTest.find({ patientId, status: { $in: ['completed', 'verified'] } })
      .select('-results -attachments -notes -rejectionReason')
      .populate('doctorId', 'name specialization')
      .sort({ testDate: -1 });

    res.json(tests);
  } catch (err) {
    next(err);
  }
};

// Get detailed test result for a patient
const getTestResultDetails = async (req, res, next) => {
  try {
    const { testId } = req.params;

    const test = await LabTest.findById(testId)
      .populate('patientId', 'name dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization')
      .populate('labTechnicianId', 'name')
      .populate('verifiedBy', 'name');

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Verify the requesting user has access to this test result
    const isPatient = req.user.role === 'patient' &&
      test.patientId._id.toString() === req.user.patientId?.toString();
    const isDoctor = req.user.role === 'doctor' &&
      test.doctorId._id.toString() === req.user.doctorId?.toString();
    const isLab = req.user.role === 'lab' &&
      test.labTechnicianId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isPatient && !isDoctor && !isLab && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to view this test result' });
    }

    res.json(test);
  } catch (err) {
    next(err);
  }
};

// Generate a test report (PDF or other format)
const generateTestReport = async (req, res, next) => {
  try {
    const { testId } = req.params;

    const test = await LabTest.findById(testId)
      .populate('patientId', 'name dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization')
      .populate('labTechnicianId', 'name')
      .populate('verifiedBy', 'name');

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // In a real application, you would generate a PDF here
    // For now, we'll return the test data as JSON
    res.json({
      message: 'Test report generated successfully',
      test,
      // In a real implementation, you would have a URL to the generated report
      reportUrl: `/api/lab-tests/${testId}/report`
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createLabTest,
  getAllLabTests,
  getLabTestById,
  updateLabTest,
  deleteLabTest,
  getPatientTestResults,
  getTestResultDetails,
  generateTestReport
};
