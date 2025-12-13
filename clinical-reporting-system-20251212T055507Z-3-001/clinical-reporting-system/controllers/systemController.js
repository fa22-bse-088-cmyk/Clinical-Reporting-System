const User = require('../models/User');
const Report = require('../models/Report');

exports.getDashboardStats = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments({});
        const activeDoctors = await User.countDocuments({ role: 'doctor' });
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalReports = await Report.countDocuments({});

        // Aggregate users by role
        const usersByRole = await User.aggregate([
            { $group: { _id: '$role', count: { $sum: 1 } } }
        ]);

        // Format for frontend { role: count }
        const roleStats = usersByRole.reduce((acc, curr) => {
            acc[curr._id] = curr.count;
            return acc;
        }, {});

        res.json({
            totalUsers,
            activeDoctors,
            totalPatients,
            totalReports,
            roleStats
        });
    } catch (err) {
        next(err);
    }
};