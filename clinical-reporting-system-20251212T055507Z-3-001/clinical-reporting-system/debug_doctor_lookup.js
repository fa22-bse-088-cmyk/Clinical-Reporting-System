const mongoose = require('mongoose');
const dotenv = require('dotenv');
const TestRequest = require('./models/TestRequest');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

dotenv.config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // 1. Find a valid user with role 'doctor'
        const validDoctorUser = await User.findOne({ role: 'doctor' }).lean();
        if (!validDoctorUser) {
            console.log("No valid doctor user found to link to.");
            return;
        }
        console.log("Found Valid Doctor User:", validDoctorUser.name, validDoctorUser._id);

        // 2. Find the broken Doctor profile (from previous logs: 68fcca79b96689272478fd79)
        const brokenDoctorId = "68fcca79b96689272478fd79";
        const doctor = await Doctor.findById(brokenDoctorId);

        if (doctor) {
            console.log("Found Broken Doctor Profile. Current userId:", doctor.userId);

            // 3. Update it
            doctor.userId = validDoctorUser._id;
            await doctor.save();
            console.log("SUCCESS: Linked Doctor Profile to User", validDoctorUser.name);
        } else {
            console.log("Broken doctor profile not found (maybe ID mismatch). Updating ALL doctors with missing users.");

            // Fallback: Fix any doctor with missing user
            const doctors = await Doctor.find({});
            for (const doc of doctors) {
                const userExists = await User.exists({ _id: doc.userId });
                if (!userExists) {
                    console.log(`Fixing Doctor ${doc._id} (User ${doc.userId} missing)...`);
                    doc.userId = validDoctorUser._id;
                    await doc.save();
                }
            }
        }

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
