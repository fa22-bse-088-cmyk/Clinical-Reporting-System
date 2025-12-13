const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

// Create a new user (admin only)
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'patient', contact = {} } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create new user (password will be hashed by pre-save hook)
    const newUser = new User({
      name,
      email,
      password, // Plain text here, hashed in model
      role,
      contact
    });

    await newUser.save();

    // Generate token for the new user
    const token = generateToken(newUser._id, newUser.role);

    // Return user data (excluding password) and token
    const userData = newUser.toObject();
    delete userData.password;

    res.status(201).json({
      user: userData,
      token
    });
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;
    const q = role ? { role } : {};
    const users = await User.find(q).skip((page - 1) * limit).limit(Number(limit)).select('-password');
    res.json(users);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id).select('-password');
    if (!u) return res.status(404).json({ message: 'Not found' });
    res.json(u);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, email, password, role, contact } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (password && password.trim() !== '') user.password = password; // Pre-save hook will hash this
    if (role) user.role = role;
    if (contact) user.contact = contact;

    await user.save();

    const updatedUser = user.toObject();
    delete updatedUser.password;

    res.json(updatedUser);
  } catch (err) { next(err); }
};

const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

// ... existing code ...

exports.delete = async (req, res, next) => {
  try {
    const userId = req.params.id;
    await User.findByIdAndDelete(userId);
    // Cleanup related profiles to ensure data consistency
    await Doctor.deleteMany({ userId: userId });
    await Patient.deleteMany({ userId: userId });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
