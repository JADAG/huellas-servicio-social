const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createVolunteer,
  getAllVolunteers,
  getVolunteer,
  updateVolunteerStatus,
  updateMyProfile,
  getVolunteerAcceptanceCertificate,
} = require("../controllers/volunteer.controller");

const router = express.Router();

router.use(protect);

router.patch("/me", restrictTo("volunteer"), updateMyProfile);

// Admin o el propio voluntario (se valida en el controlador)
router.get("/:id", restrictTo("admin", "volunteer"), getVolunteer);

router.use(restrictTo("admin"));

router.route("/").get(getAllVolunteers).post(createVolunteer);
router.get("/:id/certificate/acceptance", getVolunteerAcceptanceCertificate);
router.patch("/:id/status", updateVolunteerStatus);
router.patch("/:id", updateVolunteerStatus);

module.exports = router;
