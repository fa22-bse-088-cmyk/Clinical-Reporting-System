const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const auth = require('../middleware/auth');

router.post('/', auth, doctorController.create);
router.get('/', auth, doctorController.getAll);
router.post('/:id/slots', auth, doctorController.addSlot);

module.exports = router;
