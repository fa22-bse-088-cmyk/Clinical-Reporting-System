const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const doctor = await User.findOne({ role: 'doctor' });
        if (doctor) {
            doctor.password = 'password123';
            await doctor.save();
            console.log(`Password for ${doctor.email} reset to 'password123'`);
        } else {
            console.log('No doctor found to reset.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
