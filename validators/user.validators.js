const { body } = require("express-validator");

const updateMeValidator = [
  body("fullName").optional().isString().trim().notEmpty(),
  body("email").optional().isEmail().normalizeEmail(),
  body("password").optional().isString().isLength({ min: 6 }),
  body("role").not().exists(),
  body("isActive").not().exists()
];

const adminUpdateUserValidator = [
  body("fullName").optional().isString().trim().notEmpty(),
  body("email").optional().isEmail().normalizeEmail(),
  body("password").optional().isString().isLength({ min: 6 }),
  body("role").optional().isIn(["admin", "user"]),
  body("isActive").optional().isBoolean()
];

module.exports = { updateMeValidator, adminUpdateUserValidator };
