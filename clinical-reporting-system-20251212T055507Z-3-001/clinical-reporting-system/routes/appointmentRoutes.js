const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const auth = require('../middleware/auth');

router.post('/', auth, appointmentController.create);
router.get('/', auth, appointmentController.getAll);
router.patch('/:id/status', auth, appointmentController.updateStatus);

module.exports = router;
