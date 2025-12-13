const express = require('express');
const router = express.Router();
const systemProfileController = require('../controllers/systemProfileController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

// GET /api/system-profile - Public endpoint
router.get('/', systemProfileController.getSystemProfile);

// PUT /api/system-profile - Admin only
router.put('/', auth, checkRole(['admin']), systemProfileController.updateSystemProfile);

module.exports = router;
