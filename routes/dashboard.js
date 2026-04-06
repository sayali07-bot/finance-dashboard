const express = require("express");
const router = express.Router();
const { authMiddleware, roleGuard } = require("../middleware/auth");
const {
  getSummary,
  getCategoryTotals,
  getRecentActivity,
  getMonthlyTrends,
} = require("../controllers/dashboardController");

// All dashboard routes require login
// Viewer cannot access dashboard - analyst and admin can
router.use(authMiddleware);
router.use(roleGuard("analyst", "admin"));

// GET /api/dashboard/summary
router.get("/summary", getSummary);

// GET /api/dashboard/category-totals
router.get("/category-totals", getCategoryTotals);

// GET /api/dashboard/recent
router.get("/recent", getRecentActivity);

// GET /api/dashboard/monthly-trends
router.get("/monthly-trends", getMonthlyTrends);

module.exports = router;
