const jwt = require('jsonwebtoken');
require('dotenv').config();

const auth = (req, res, next) => {
  try {
    const authHeader = req.header('Authorization') || req.header('authorization') || req.header('x-auth-token');
    if (!authHeader) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    // Accept formats: 'Bearer <token>' or just the token
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

    if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach user info to request
    next();
  } catch (error) {
    console.error('Auth middleware error:', error && error.stack ? error.stack : error);
    // Differentiate token errors vs other errors
    if (error.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token expired.' });
    if (error.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token.' });
    res.status(500).json({ message: 'Authentication error' });
  }
};

module.exports = auth;
