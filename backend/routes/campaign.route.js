const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createCampaign,
  getAllCampaigns,
  getCampaign,
} = require("../controllers/campaign.controller");

const router = express.Router();

// Formulario público: solo permite crear, nunca consultar
router.post("/", createCampaign);
router.get("/", protect, restrictTo("admin"), getAllCampaigns);
router.get("/:id", protect, restrictTo("admin"), getCampaign);

module.exports = router;
