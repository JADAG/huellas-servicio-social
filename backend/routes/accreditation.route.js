const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
  createAccreditation,
  approveAccreditation,
  rejectAccreditation,
  getStudentAccreditations,
  getAllAccreditations,
  assignManualHours,
} = require("../controllers/accreditation.controller");

const router = express.Router();

router.use(protect);

// Un estudiante solo puede registrar y consultar lo suyo (se valida en el controlador)
router.post("/", restrictTo("admin", "student"), createAccreditation);
router.get("/", restrictTo("admin"), getAllAccreditations);
router.get("/student/:studentId", restrictTo("admin", "student"), getStudentAccreditations);
router.patch("/:id/approve", restrictTo("admin"), approveAccreditation);
router.patch("/:id/reject", restrictTo("admin"), rejectAccreditation);
router.patch("/:id/manual-hours", restrictTo("admin"), assignManualHours);
module.exports = router;
