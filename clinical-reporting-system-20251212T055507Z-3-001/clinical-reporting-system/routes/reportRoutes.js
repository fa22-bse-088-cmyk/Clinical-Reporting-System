const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');
const { upload } = require('../config/multerConfig');

// New generic report creation endpoint that handles both JSON and file uploads
router.post('/', auth, upload.any(), async (req, res, next) => {
    try {
        // If request has files, use uploadFileReport
        if (req.files && req.files.length > 0) {
            // Handle file uploads
            req.body.files = req.files;
            return reportController.uploadFileReport(req, res, next);
        } 
        // If request has templateId, use createFromTemplate
        else if (req.body.templateId) {
            return reportController.createFromTemplate(req, res, next);
        }
        // Otherwise, return error
        else {
            return res.status(400).json({
                success: false,
                message: 'Either files or templateId is required',
                details: 'Please provide either file uploads or a templateId with values'
            });
        }
    } catch (error) {
        console.error('Error in generic report endpoint:', error);
        next(error);
    }
});

// Existing specific endpoints (kept for backward compatibility)
router.post('/create-from-template', auth, reportController.createFromTemplate);
router.post('/upload', auth, upload.array('files', 10), reportController.uploadFileReport);

// Existing GET endpoints
router.get('/', auth, reportController.getAll);
router.get('/patient/:patientId', auth, reportController.getByPatient);
router.get('/doctor/:doctorId', auth, reportController.getByDoctor);

module.exports = router;
