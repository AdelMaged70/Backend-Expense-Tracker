const { body } = require("express-validator");

const signupValidator = [
  body("fullName").isString().trim().notEmpty().withMessage("fullName is required"),
  body("email").isEmail().normalizeEmail().withMessage("valid email is required"),
  body("password").isString().isLength({ min: 6 }).withMessage("password must be at least 6 characters")
];

const signinValidator = [
  body("email").isEmail().normalizeEmail().withMessage("valid email is required"),
  body("password").isString().notEmpty().withMessage("password is required")
];

module.exports = { signupValidator, signinValidator };
