const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Check Bearer token first
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      // Bearer token invalid, fall through to cookie check
    }
  }

  // Check httpOnly cookie as fallback
  if (req.cookies && req.cookies.vsb_token) {
    try {
      const decoded = jwt.verify(req.cookies.vsb_token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      // Cookie token invalid
    }
  }

  return res.status(401).json({ message: 'Not authorized, no token' });
};

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

module.exports = { protect, generateToken };