const express = require("express");
const router = express.Router();
const { authMiddleware, roleGuard } = require("../middleware/auth");
const {
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
} = require("../controllers/userController");

// All user routes require login
router.use(authMiddleware);

// GET /api/users  - admin only
router.get("/", roleGuard("admin"), getAllUsers);

// GET /api/users/:id  - admin only
router.get("/:id", roleGuard("admin"), getUserById);

// PUT /api/users/:id/role  - admin only
router.put("/:id/role", roleGuard("admin"), updateUserRole);

// PUT /api/users/:id/status  - admin only
router.put("/:id/status", roleGuard("admin"), updateUserStatus);

module.exports = router;
