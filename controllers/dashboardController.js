const { db } = require("../config/db");

// GET /api/dashboard/summary  - total income, expense, net balance
function getSummary(req, res) {
  const income = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM records WHERE type = 'income' AND is_deleted = 0")
    .get();

  const expense = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM records WHERE type = 'expense' AND is_deleted = 0")
    .get();

  const totalIncome  = income.total;
  const totalExpense = expense.total;
  const netBalance   = totalIncome - totalExpense;

  return res.status(200).json({
    totalIncome,
    totalExpense,
    netBalance,
  });
}

// GET /api/dashboard/category-totals  - totals grouped by category
function getCategoryTotals(req, res) {
  const totals = db
    .prepare(
      `SELECT category, type, SUM(amount) AS total
       FROM records
       WHERE is_deleted = 0
       GROUP BY category, type
       ORDER BY total DESC`
    )
    .all();

  return res.status(200).json({ categoryTotals: totals });
}

// GET /api/dashboard/recent  - last 5 transactions
function getRecentActivity(req, res) {
  const recent = db
    .prepare(
      "SELECT * FROM records WHERE is_deleted = 0 ORDER BY created_at DESC LIMIT 5"
    )
    .all();

  return res.status(200).json({ recentActivity: recent });
}

// GET /api/dashboard/monthly-trends  - monthly totals for current year
function getMonthlyTrends(req, res) {
  const trends = db
    .prepare(
      `SELECT strftime('%Y-%m', date) AS month, type, SUM(amount) AS total
       FROM records
       WHERE is_deleted = 0
       GROUP BY month, type
       ORDER BY month ASC`
    )
    .all();

  return res.status(200).json({ monthlyTrends: trends });
}

module.exports = { getSummary, getCategoryTotals, getRecentActivity, getMonthlyTrends };
