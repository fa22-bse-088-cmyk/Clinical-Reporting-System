const User = require('../models/User');
const { verifyToken, getTokenFromHeader } = require('../utils/jwt');

module.exports = async function (req, res, next) {
  // Try to get token from Authorization header first
  const token = getTokenFromHeader(req);
  
  if (token) {
    // JWT Authentication
    try {
      const decoded = verifyToken(token);
      if (!decoded) {
        return res.status(401).json({ message: 'Invalid or expired token' });
      }
      
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      
      req.user = user;
      return next();
    } catch (err) {
      return next(err);
    }
  }
  
  // Fallback to session-based authentication
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  try {
    const user = await User.findById(req.session.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
