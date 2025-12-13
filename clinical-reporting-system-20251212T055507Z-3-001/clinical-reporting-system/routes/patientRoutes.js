const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const auth = require('../middleware/auth');

router.post('/', auth, patientController.create);
router.post('/register', auth, patientController.registerPatient);
router.get('/', auth, patientController.getAll);
router.get('/:id', auth, patientController.getById);
router.put('/:id', auth, patientController.update);

module.exports = router;
