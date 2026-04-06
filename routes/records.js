const express = require("express");
const router = express.Router();
const { authMiddleware, roleGuard } = require("../middleware/auth");
const {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require("../controllers/recordController");

// All record routes require login
router.use(authMiddleware);

// POST /api/records  - admin only
router.post("/", roleGuard("admin"), createRecord);

// GET /api/records  - viewer, analyst, admin can view
router.get("/", roleGuard("viewer", "analyst", "admin"), getAllRecords);

// GET /api/records/:id  - viewer, analyst, admin can view
router.get("/:id", roleGuard("viewer", "analyst", "admin"), getRecordById);

// PUT /api/records/:id  - admin only
router.put("/:id", roleGuard("admin"), updateRecord);

// DELETE /api/records/:id  - admin only
router.delete("/:id", roleGuard("admin"), deleteRecord);

module.exports = router;
