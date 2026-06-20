const jwt = require('jsonwebtoken');
const User = require('../models/User');

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user) {
        req.user = { id: user._id, name: user.name, email: user.email };
      }
    }
  } catch {
    /* token yaroqsiz bo'lsa ham davom etadi */
  }
  next();
};

module.exports = optionalAuth;
