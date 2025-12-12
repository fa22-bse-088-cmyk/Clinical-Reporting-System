const express = require('express');
const router = express.Router();
const controller = require('../controllers/prescriptionController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

router.post('/', auth, checkRole(['doctor','admin']), controller.create);
router.get('/', auth, controller.getAll);
router.get('/patient/:patientId', auth, controller.getByPatient);
router.get('/doctor/:doctorId', auth, controller.getByDoctor);

module.exports = router;

