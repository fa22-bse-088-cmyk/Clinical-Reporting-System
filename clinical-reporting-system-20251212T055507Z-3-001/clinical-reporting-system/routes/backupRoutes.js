const express = require('express');
const router = express.Router();
const controller = require('../controllers/backupController');
const auth = require('../middleware/auth');

router.post('/', auth, controller.create);
router.get('/', auth, controller.list);

module.exports = router;
