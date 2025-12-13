require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');

const connectDB = require('./config/db');
const seedAdmin = require('./utils/seedAdmin');

// Seed admin user
seedAdmin().catch(err => {
  console.error('Failed to seed admin user:', err);
});

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const patientRoutes = require('./routes/patientRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const templateRoutes = require('./routes/testTemplateRoutes');
const testRequestRoutes = require('./routes/testRequestRoutes');
const labTestRoutes = require('./routes/labTestRoutes');
const reportRoutes = require('./routes/reportRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const backupRoutes = require('./routes/backupRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const systemRoutes = require('./routes/systemRoutes');
const systemProfileRoutes = require('./routes/systemProfileRoutes');

const app = express();
connectDB();

app.use(cors({
  origin: true, // Allow all origins for development
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI || 'mongodb://localhost:27017/clinical-reporting',
    ttl: 7 * 24 * 60 * 60 // 7 days
  }),
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
}));

// serve uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/test-templates', templateRoutes);
app.use('/api/test-requests', testRequestRoutes);
app.use('/api/lab-tests', labTestRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/backups', backupRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/system-profile', systemProfileRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true, ts: new Date() }));

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
