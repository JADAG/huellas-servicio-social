const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createTalk,
  getAllTalks,
  getTalk,
} = require("../controllers/talk.controller");

const router = express.Router();

// Formulario público: solo permite crear, nunca consultar
router.post("/", createTalk);
router.get("/", protect, restrictTo("admin"), getAllTalks);
router.get("/:id", protect, restrictTo("admin"), getTalk);

module.exports = router;
