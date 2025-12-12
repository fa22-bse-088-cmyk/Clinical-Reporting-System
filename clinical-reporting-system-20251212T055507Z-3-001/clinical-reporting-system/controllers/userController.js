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
    const upd = req.body; delete upd.password;
    const user = await User.findByIdAndUpdate(req.params.id, upd, { new: true }).select('-password');
    res.json(user);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
