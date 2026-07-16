const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");

function toSafeUser(user) {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  return obj;
}

async function getMe(req, res) {
  res.json(toSafeUser(req.user));
}

async function updateMe(req, res, next) {
  try {
    const update = {};
    if (req.body.fullName !== undefined) update.fullName = req.body.fullName;
    if (req.body.email !== undefined) update.email = String(req.body.email).toLowerCase();
    if (req.body.password !== undefined) update.password = await bcrypt.hash(req.body.password, 10);

    if (update.email) {
      const exists = await User.findOne({ email: update.email, _id: { $ne: req.user._id } });
      if (exists) return res.status(409).json({ message: "Email already in use" });
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.json(toSafeUser(user));
  } catch (err) {
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const { search, role, isActive, page = "1", limit = "20" } = req.query;

    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = String(isActive).toLowerCase() === "true";
    if (search) {
      query.$or = [
        { fullName: { $regex: String(search), $options: "i" } },
        { email: { $regex: String(search), $options: "i" } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query)
    ]);

    res.json({
      items: items.map(toSafeUser),
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum)
    });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateUser(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: "User not found" });

    const update = {};
    if (req.body.fullName !== undefined) update.fullName = req.body.fullName;
    if (req.body.email !== undefined) update.email = String(req.body.email).toLowerCase();
    if (req.body.role !== undefined) update.role = req.body.role;
    if (req.body.isActive !== undefined) update.isActive = req.body.isActive;
    if (req.body.password !== undefined) update.password = await bcrypt.hash(req.body.password, 10);

    if (update.email) {
      const exists = await User.findOne({ email: update.email, _id: { $ne: id } });
      if (exists) return res.status(409).json({ message: "Email already in use" });
    }

    const user = await User.findByIdAndUpdate(id, update, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(toSafeUser(user));
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe, listUsers, adminUpdateUser };
