const express = require('express');
const router = express.Router();
const controller = require('../controllers/notificationController');
const auth = require('../middleware/auth');

router.get('/', auth, controller.getForUser);

module.exports = router;
