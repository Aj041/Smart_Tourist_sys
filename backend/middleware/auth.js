// middleware/auth.js
const jwt  = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith("Bearer "))
      token = req.headers.authorization.split(" ")[1];
    else if (req.cookies?.token)
      token = req.cookies.token;

    if (!token)
      return res.status(401).json({ success: false, error: "Not authenticated" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await User.findById(decoded.id).select("-password");
    if (!user)     return res.status(401).json({ success: false, error: "User not found" });
    if (!user.isActive) return res.status(403).json({ success: false, error: "Account deactivated" });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: "Invalid or expired token" });
  }
};

exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, error: "Insufficient permissions" });
  next();
};

// Optional — doesn't block if no token, just sets req.user if valid
exports.optionalAuth = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (auth?.startsWith("Bearer ")) {
      const token   = auth.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
    }
  } catch { /* ignore */ }
  next();
};
