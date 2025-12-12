const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const email = 'lab1@clinic.com';
        let user = await User.findOne({ email });

        if (!user) {
            user = new User({
                name: 'Lab Tech One',
                email: email,
                password: 'password123',
                role: 'lab'
            });
            await user.save();
            console.log(`Created Lab user: ${email}`);
        } else {
            console.log(`Lab user exists: ${email}`);
            if (user.role !== 'lab') {
                user.role = 'lab';
                await user.save();
                console.log('Fixed role to lab');
            }
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
