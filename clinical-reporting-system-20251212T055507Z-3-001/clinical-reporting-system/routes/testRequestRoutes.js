const express = require('express');
const router = express.Router();
const controller = require('../controllers/testRequestController');
const auth = require('../middleware/auth');

router.post('/', auth, controller.create);
router.get('/', auth, controller.getAll);
router.patch('/:id/status', auth, controller.updateStatus);

module.exports = router;
