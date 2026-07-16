const { body } = require("express-validator");

const createTransactionValidator = [
  body("title").isString().trim().notEmpty().withMessage("title is required"),
  body("amount").isNumeric().withMessage("amount is required"),
  body("type").isIn(["income", "expense"]).withMessage("type must be income or expense"),
  body("category").isString().trim().notEmpty().withMessage("category is required"),
  body("date").isISO8601().withMessage("date must be a valid ISO date"),
  body("notes").optional().isString().trim()
];

const updateTransactionValidator = [
  body("title").optional().isString().trim().notEmpty(),
  body("amount").optional().isNumeric(),
  body("type").optional().isIn(["income", "expense"]),
  body("category").optional().isString().trim().notEmpty(),
  body("date").optional().isISO8601(),
  body("notes").optional().isString().trim()
];

module.exports = { createTransactionValidator, updateTransactionValidator };
