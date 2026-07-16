const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

function getOwnerQuery(req) {
  if (req.user.role === "admin" && req.query.createdBy) {
    return { createdBy: req.query.createdBy };
  }
  if (req.user.role === "admin") return {};
  return { createdBy: req.user._id };
}

async function createTransaction(req, res, next) {
  try {
    const { title, amount, type, category, date, notes } = req.body;
    const tx = await Transaction.create({
      title,
      amount,
      type,
      category,
      date: new Date(date),
      notes: notes || "",
      createdBy: req.user._id
    });
    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
}

async function getTransactions(req, res, next) {
  try {
    const ownerQuery = getOwnerQuery(req);

    const {
      search,
      type,
      category,
      startDate,
      endDate,
      page = "1",
      limit = "20",
      sortBy = "date",
      sortOrder = "desc"
    } = req.query;

    const query = { ...ownerQuery };

    if (search) {
      query.title = { $regex: String(search), $options: "i" };
    }
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const allowedSort = new Set(["date", "createdAt", "amount", "title", "category", "type"]);
    const sortField = allowedSort.has(sortBy) ? sortBy : "date";
    const sortDir = String(sortOrder).toLowerCase() === "asc" ? 1 : -1;

    const [items, total] = await Promise.all([
      Transaction.find(query).sort({ [sortField]: sortDir }).skip(skip).limit(limitNum),
      Transaction.countDocuments(query)
    ]);

    res.json({
      items,
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum)
    });
  } catch (err) {
    next(err);
  }
}

async function getTransactionById(req, res, next) {
  try {
    const ownerQuery = getOwnerQuery(req);
    const filter = { _id: req.params.id, ...ownerQuery };
    const tx = await Transaction.findOne(filter);
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    res.json(tx);
  } catch (err) {
    if (err instanceof mongoose.Error.CastError) return res.status(404).json({ message: "Transaction not found" });
    next(err);
  }
}

async function updateTransaction(req, res, next) {
  try {
    const ownerQuery = getOwnerQuery(req);
    const filter = { _id: req.params.id, ...ownerQuery };
    const update = { ...req.body };
    if (update.date) update.date = new Date(update.date);

    const tx = await Transaction.findOneAndUpdate(filter, update, { new: true });
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    res.json(tx);
  } catch (err) {
    if (err instanceof mongoose.Error.CastError) return res.status(404).json({ message: "Transaction not found" });
    next(err);
  }
}

async function deleteTransaction(req, res, next) {
  try {
    const ownerQuery = getOwnerQuery(req);
    const filter = { _id: req.params.id, ...ownerQuery };
    const tx = await Transaction.findOneAndDelete(filter);
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    res.json({ ok: true });
  } catch (err) {
    if (err instanceof mongoose.Error.CastError) return res.status(404).json({ message: "Transaction not found" });
    next(err);
  }
}

async function getSummaryStats(req, res, next) {
  try {
    const match = req.user.role === "admin" && req.query.createdBy ? { createdBy: new mongoose.Types.ObjectId(req.query.createdBy) } : { createdBy: req.user._id };
    const rows = await Transaction.aggregate([
      { $match: match },
      { $group: { _id: "$type", total: { $sum: "$amount" } } }
    ]);

    const income = rows.find((r) => r._id === "income")?.total || 0;
    const expense = rows.find((r) => r._id === "expense")?.total || 0;
    res.json({ income, expense, balance: income - expense });
  } catch (err) {
    next(err);
  }
}

async function getRecentTransactions(req, res, next) {
  try {
    const ownerQuery = getOwnerQuery(req);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "5", 10) || 5));
    const items = await Transaction.find(ownerQuery).sort({ date: -1, createdAt: -1 }).limit(limit);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummaryStats,
  getRecentTransactions
};
