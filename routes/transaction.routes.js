const router = require("express").Router();

const { auth } = require("../middlewares/auth");
const { validate } = require("../validators/validate");
const { createTransactionValidator, updateTransactionValidator } = require("../validators/transaction.validators");
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummaryStats,
  getRecentTransactions
} = require("../controllers/transaction.controller");

router.use(auth);

router.get("/stats/summary", getSummaryStats);
router.get("/recent", getRecentTransactions);

router.get("/", getTransactions);
router.post("/", createTransactionValidator, validate, createTransaction);

router.get("/:id", getTransactionById);
router.put("/:id", updateTransactionValidator, validate, updateTransaction);
router.delete("/:id", deleteTransaction);

module.exports = router;
