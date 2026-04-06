const { db } = require("../config/db");

// GET /api/users  - get all users (admin only)
function getAllUsers(req, res) {
  const users = db
    .prepare("SELECT id, name, email, role, status, created_at FROM users")
    .all();

  return res.status(200).json({ users });
}

// GET /api/users/:id  - get one user
function getUserById(req, res) {
  const { id } = req.params;

  const user = db
    .prepare("SELECT id, name, email, role, status, created_at FROM users WHERE id = ?")
    .get(id);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  return res.status(200).json({ user });
}

// PUT /api/users/:id/role  - update user role (admin only)
function updateUserRole(req, res) {
  const { id } = req.params;
  const { role } = req.body;

  const validRoles = ["viewer", "analyst", "admin"];
  if (!role || !validRoles.includes(role)) {
    return res.status(400).json({ message: "Role must be one of: viewer, analyst, admin." });
  }

  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);

  return res.status(200).json({ message: "User role updated successfully." });
}

// PUT /api/users/:id/status  - update user status (admin only)
function updateUserStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ["active", "inactive"];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: "Status must be either 'active' or 'inactive'." });
  }

  // Admin cannot deactivate themselves
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: "You cannot change your own status." });
  }

  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, id);

  return res.status(200).json({ message: `User status updated to '${status}'.` });
}

module.exports = { getAllUsers, getUserById, updateUserRole, updateUserStatus };
