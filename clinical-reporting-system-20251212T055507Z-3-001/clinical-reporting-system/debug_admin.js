
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crs_db';

async function diagnose() {
    try {
        console.log('Connecting to MongoDB at:', MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log('Connected.');

        const email = 'admin@crs.com';
        const password = 'password';

        const admin = await User.findOne({ email });

        if (!admin) {
            console.error('❌ Admin user NOT found in database!');
        } else {
            console.log('✅ Admin user found:', admin.email);
            console.log('   Current Hash:', admin.password);

            const isMatch = await bcrypt.compare(password, admin.password);
            console.log(`   Trying validation with password '${password}':`, isMatch ? '✅ MATCH' : '❌ NO MATCH');

            if (!isMatch) {
                console.log('⚠️ Password mismatch detected. Attempting force reset...');
                admin.password = password; // Will be hashed by pre-save
                await admin.save();
                console.log('✅ Admin password reset to:', password);

                const newMatch = await bcrypt.compare(password, admin.password);
                console.log('   Re-validation:', newMatch ? '✅ MATCH' : '❌ NO MATCH');
            }
        }

    } catch (error) {
        console.error('Diagnosis Error:', error);
    } finally {
        try { await mongoose.disconnect(); } catch { }
        process.exit();
    }
}

diagnose();
