const jwt = require("jsonwebtoken");
const { db } = require("../config/db");

const JWT_SECRET = "finance_dashboard_secret_key";

// Verify the JWT token sent in Authorization header
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided. Please login first." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Check if user still exists and is active
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    if (user.status !== "active") {
      return res.status(403).json({ message: "Your account is inactive. Please contact admin." });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

// Role-based access control
// Pass one or more allowed roles, e.g., roleGuard("admin") or roleGuard("admin", "analyst")
function roleGuard(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. This action requires one of these roles: ${allowedRoles.join(", ")}`,
      });
    }
    next();
  };
}

module.exports = { authMiddleware, roleGuard, JWT_SECRET };
