const mongoose = require('mongoose');
require('dotenv').config();

// Define schemas manually to avoid model import issues
const TestRequestSchema = new mongoose.Schema({
    status: { type: String, enum: ['pending', 'in-progress', 'done'], default: 'pending' },
    testName: String
});
const LabTestSchema = new mongoose.Schema({
    testRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestRequest' },
    status: String
}); // LabTest is the "Report"

const TestRequest = mongoose.model('TestRequest', TestRequestSchema);
const LabTest = mongoose.model('LabTest', LabTestSchema);

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // 1. Find all In-Progress requests
        const inProgressRequests = await TestRequest.find({ status: 'in-progress' });
        console.log(`Found ${inProgressRequests.length} IN-PROGRESS requests.`);

        for (const req of inProgressRequests) {
            // 2. Check if a LabTest (report) exists for this request
            const report = await LabTest.findOne({ testRequestId: req._id });
            if (report) {
                console.log(`MISMATCH: Request ${req._id} (${req.testName}) is IN-PROGRESS but has report ${report._id}. Fixing...`);

                // FIX: Update status to done
                req.status = 'done';
                await req.save();
                console.log(`FIXED: Request ${req._id} marked as DONE.`);
            } else {
                console.log(`OK: Request ${req._id} is truly in-progress (no report yet).`);
            }
        }

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
