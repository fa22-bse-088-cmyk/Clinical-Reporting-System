const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');

router.get('/info', (req, res) => {
  res.json({
    name: 'Clinical Reporting System',
    version: '1.0.0',
    time: new Date()
  });
});

router.get('/stats', systemController.getDashboardStats);

module.exports = router;
