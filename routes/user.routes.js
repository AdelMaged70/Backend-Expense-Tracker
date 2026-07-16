const router = require("express").Router();

const { auth } = require("../middlewares/auth");
const { admin } = require("../middlewares/admin");
const { validate } = require("../validators/validate");
const { updateMeValidator, adminUpdateUserValidator } = require("../validators/user.validators");
const { getMe, updateMe, listUsers, adminUpdateUser } = require("../controllers/user.controller");

router.use(auth);

router.get("/me", getMe);
router.put("/me", updateMeValidator, validate, updateMe);

router.get("/", admin, listUsers);
router.put("/:id", admin, adminUpdateUserValidator, validate, adminUpdateUser);

module.exports = router;
