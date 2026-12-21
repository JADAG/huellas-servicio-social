const express = require("express");
const {
  register,
  login,
  me,
  signup,
  signupVolunteer,
  activateVolunteer,
} = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/signup", signup);
router.post(
  "/signup-volunteer",
  signupVolunteer,
);
router.post(
  "/activate-volunteer",
  activateVolunteer,
);
router.get("/me", protect, me);

module.exports = router;
