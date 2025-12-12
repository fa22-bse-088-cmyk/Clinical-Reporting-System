const mongoose = require('mongoose');

const TestResultSchema = new mongoose.Schema({
  fieldName: { type: String, required: true },
  value: { type: String, required: true },
  unit: String,
  referenceRange: String,
  isAbnormal: { type: Boolean, default: false }
});

const LabTestSchema = new mongoose.Schema({
  testRequestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TestRequest'
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  labTechnicianId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  testName: {
    type: String,
    required: true
  },
  testTemplateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TestTemplate'
  },
  testDate: {
    type: Date,
    default: Date.now
  },
  results: [TestResultSchema],
  notes: String,
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'verified', 'rejected'],
    default: 'pending'
  },
  attachments: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  rejectionReason: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for test report URL
LabTestSchema.virtual('reportUrl').get(function () {
  return `/api/lab-tests/${this._id}/report`;
});

// Update the related TestRequest when a LabTest is created/updated
LabTestSchema.post('save', async function (doc) {
  // Only update test request if it exists
  if (doc.testRequestId) {
    const TestRequest = mongoose.model('TestRequest');

    if (doc.status === 'completed' || doc.status === 'verified') {
      await TestRequest.findByIdAndUpdate(
        doc.testRequestId,
        { status: 'done' }
      );
    } else if (doc.status === 'in-progress') {
      await TestRequest.findByIdAndUpdate(
        doc.testRequestId,
        { status: 'in-progress' }
      );
    }
  }
});

// Create notification when test is completed
LabTestSchema.post('findOneAndUpdate', async function (doc) {
  if (this.getUpdate().$set?.status === 'completed' && doc) {
    const Notification = mongoose.model('Notification');

    // Notify the doctor
    await Notification.create({
      userId: doc.doctorId,
      title: 'Test Results Ready',
      body: `Test results for ${doc.testName} are ready for review.`
    });

    // Get patient's user ID to notify
    const Patient = mongoose.model('Patient');
    const patient = await Patient.findById(doc.patientId);

    if (patient) {
      await Notification.create({
        userId: patient.userId,
        title: 'Test Results Available',
        body: `Your test results for ${doc.testName} are now available.`
      });
    }
  }
});

module.exports = mongoose.model('LabTest', LabTestSchema);
