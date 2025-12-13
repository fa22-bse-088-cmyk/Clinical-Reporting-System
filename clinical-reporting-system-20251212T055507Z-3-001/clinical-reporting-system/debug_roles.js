const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/clinical_reporting');
        console.log('Connected to DB');

        const users = await User.find({});
        console.log('--- ALL USERS ---');
        users.forEach(u => {
            console.log(`Name: ${u.name}, Email: ${u.email}, Role: '${u.role}'`);
        });

        const patientCount = await User.countDocuments({ role: 'patient' });
        console.log(`count({role: 'patient'}) = ${patientCount}`);

        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

run();
