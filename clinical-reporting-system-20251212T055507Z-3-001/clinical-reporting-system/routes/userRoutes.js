const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

// Admin only routes
router.post('/', auth, checkRole(['admin']), userController.createUser);

// Protected routes (require authentication)
router.get('/', auth, userController.getAll);
router.get('/:id', auth, userController.getById);
router.put('/:id', auth, checkRole(['admin']), userController.update);
router.delete('/:id', auth, checkRole(['admin']), userController.delete);

module.exports = router;
