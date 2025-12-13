const SystemProfile = require('../models/SystemProfile');

// Get system profile (public endpoint)
exports.getSystemProfile = async (req, res, next) => {
    try {
        let profile = await SystemProfile.findOne();

        // If no profile exists, create one with defaults
        if (!profile) {
            profile = new SystemProfile({});
            await profile.save();
        }

        res.json(profile);
    } catch (err) {
        next(err);
    }
};

// Update system profile (admin only)
exports.updateSystemProfile = async (req, res, next) => {
    try {
        const { systemName, phone, email, address } = req.body;

        let profile = await SystemProfile.findOne();

        if (!profile) {
            // Create new profile if none exists
            profile = new SystemProfile({
                systemName,
                phone,
                email,
                address
            });
        } else {
            // Update existing profile
            if (systemName) profile.systemName = systemName;
            if (phone) profile.phone = phone;
            if (email) profile.email = email;
            if (address) profile.address = address;
        }

        await profile.save();

        res.json({ message: 'System profile updated successfully', profile });
    } catch (err) {
        next(err);
    }
};
