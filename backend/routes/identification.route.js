const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createIdentification,
  getAllIdentifications,
  getIdentification,
  updateIdentificationStatus,
} = require("../controllers/identification.controller");

const router = express.Router();

// Formulario público: solo permite crear, nunca consultar
router.post("/", createIdentification);
router.get("/", protect, restrictTo("admin"), getAllIdentifications);
router.patch("/:id/status", protect, restrictTo("admin"), updateIdentificationStatus);
router.get("/:id", protect, restrictTo("admin"), getIdentification);

module.exports = router;
