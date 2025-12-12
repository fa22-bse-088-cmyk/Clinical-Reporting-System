const express = require('express');
const router = express.Router();
const controller = require('../controllers/labTestController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

// Lab technician routes
router.post('/', auth, checkRole(['lab', 'admin']), controller.createLabTest);
router.get('/', auth, controller.getAllLabTests);
router.get('/:id', auth, controller.getLabTestById);
router.put('/:id', auth, checkRole(['lab', 'admin']), controller.updateLabTest);
router.delete('/:id', auth, checkRole(['admin']), controller.deleteLabTest);

// Patient and doctor routes
router.get('/patient/:patientId', auth, controller.getPatientTestResults);
router.get('/result/:testId', auth, controller.getTestResultDetails);
router.get('/:id/report', auth, controller.generateTestReport);

module.exports = router;
