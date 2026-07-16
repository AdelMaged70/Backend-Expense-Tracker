const router = require("express").Router();

const { signup, signin } = require("../controllers/auth.controller");
const { signupValidator, signinValidator } = require("../validators/auth.validators");
const { validate } = require("../validators/validate");

router.post("/signup", signupValidator, validate, signup);
router.post("/signin", signinValidator, validate, signin);

module.exports = router;
