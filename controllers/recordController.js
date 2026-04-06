const { db } = require("../config/db");

// POST /api/records  - create a new record (admin only)
function createRecord(req, res) {
  const { amount, type, category, date, notes } = req.body;

  // Validation
  if (!amount || !type || !category || !date) {
    return res.status(400).json({ message: "Amount, type, category, and date are required." });
  }

  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ message: "Amount must be a positive number." });
  }

  const validTypes = ["income", "expense"];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ message: "Type must be either 'income' or 'expense'." });
  }

  // Simple date format check (YYYY-MM-DD)
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({ message: "Date must be in YYYY-MM-DD format." });
  }

  const result = db
    .prepare(
      "INSERT INTO records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(amount, type, category, date, notes || "", req.user.id);

  return res.status(201).json({
    message: "Record created successfully.",
    recordId: result.lastInsertRowid,
  });
}

// GET /api/records  - get all records with optional filters
function getAllRecords(req, res) {
  const { type, category, date, page = 1, limit = 10 } = req.query;

  let query = "SELECT * FROM records WHERE is_deleted = 0";
  const params = [];

  if (type) {
    query += " AND type = ?";
    params.push(type);
  }

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }

  if (date) {
    query += " AND date = ?";
    params.push(date);
  }

  // Pagination
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  query += " ORDER BY date DESC LIMIT ? OFFSET ?";
  params.push(limitNum, offset);

  const records = db.prepare(query).all(...params);

  return res.status(200).json({ page: pageNum, limit: limitNum, records });
}

// GET /api/records/:id  - get single record
function getRecordById(req, res) {
  const { id } = req.params;

  const record = db
    .prepare("SELECT * FROM records WHERE id = ? AND is_deleted = 0")
    .get(id);

  if (!record) {
    return res.status(404).json({ message: "Record not found." });
  }

  return res.status(200).json({ record });
}

// PUT /api/records/:id  - update a record (admin only)
function updateRecord(req, res) {
  const { id } = req.params;
  const { amount, type, category, date, notes } = req.body;

  const record = db
    .prepare("SELECT * FROM records WHERE id = ? AND is_deleted = 0")
    .get(id);

  if (!record) {
    return res.status(404).json({ message: "Record not found." });
  }

  // Use existing values if not provided
  const updatedAmount   = amount   !== undefined ? amount   : record.amount;
  const updatedType     = type     !== undefined ? type     : record.type;
  const updatedCategory = category !== undefined ? category : record.category;
  const updatedDate     = date     !== undefined ? date     : record.date;
  const updatedNotes    = notes    !== undefined ? notes    : record.notes;

  if (typeof updatedAmount !== "number" || updatedAmount <= 0) {
    return res.status(400).json({ message: "Amount must be a positive number." });
  }

  const validTypes = ["income", "expense"];
  if (!validTypes.includes(updatedType)) {
    return res.status(400).json({ message: "Type must be either 'income' or 'expense'." });
  }

  db.prepare(
    "UPDATE records SET amount = ?, type = ?, category = ?, date = ?, notes = ? WHERE id = ?"
  ).run(updatedAmount, updatedType, updatedCategory, updatedDate, updatedNotes, id);

  return res.status(200).json({ message: "Record updated successfully." });
}

// DELETE /api/records/:id  - soft delete (admin only)
function deleteRecord(req, res) {
  const { id } = req.params;

  const record = db
    .prepare("SELECT id FROM records WHERE id = ? AND is_deleted = 0")
    .get(id);

  if (!record) {
    return res.status(404).json({ message: "Record not found." });
  }

  db.prepare("UPDATE records SET is_deleted = 1 WHERE id = ?").run(id);

  return res.status(200).json({ message: "Record deleted successfully." });
}

module.exports = { createRecord, getAllRecords, getRecordById, updateRecord, deleteRecord };
