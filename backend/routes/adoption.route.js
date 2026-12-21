const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createAdoption,
  getAllAdoptions,
  getAdoption,
  completeAdoption,
} = require("../controllers/adoption.controller");

const router = express.Router();

// Formulario público: solo permite crear, nunca consultar
router.post("/", createAdoption);
router.get("/", protect, restrictTo("admin"), getAllAdoptions);
router.patch("/:id/complete", protect, restrictTo("admin"), completeAdoption);
router.get("/:id", protect, restrictTo("admin"), getAdoption);

module.exports = router;
