const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createJoinRequest,
  getAllJoinRequests,
  updateJoinRequestStatus,
} = require("../controllers/join-request.controller");

const router = express.Router();

// Formulario público: solo permite crear, nunca consultar
router.post("/", createJoinRequest);
router.get("/", protect, restrictTo("admin"), getAllJoinRequests);
router.patch("/:id/status", protect, restrictTo("admin"), updateJoinRequestStatus);

module.exports = router;
