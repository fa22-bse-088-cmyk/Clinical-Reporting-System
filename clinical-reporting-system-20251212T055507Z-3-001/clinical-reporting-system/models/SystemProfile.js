const mongoose = require('mongoose');

const SystemProfileSchema = new mongoose.Schema({
    systemName: {
        type: String,
        required: true,
        default: 'Clinical Reporting System'
    },
    phone: {
        type: String,
        required: true,
        default: '+1 (555) 123-4567'
    },
    email: {
        type: String,
        required: true,
        default: 'info@crs-health.com'
    },
    address: {
        type: String,
        required: true,
        default: '123 Healthcare Ave, Medical District, NY 10001'
    }
}, { timestamps: true });

module.exports = mongoose.model('SystemProfile', SystemProfileSchema);
