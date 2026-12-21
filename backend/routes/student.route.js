const express = require("express");
const { studentChecks } = require("../validators/student.validator");
const validator = require("../middlewares/validator");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const router = express.Router();

const {
  createStudent,
  getStudent,
  getStudentByAuthId,
  getAllStudents,
  updateStudent,
  updateMyStudent,
  deleteStudent,
  getAcceptanceCertificate,
  getCompletionCertificate,
  verifyHashedCertificate,
  checkInactivity,
} = require("../controllers/student.controller.js");

// Pública a propósito: la firma HMAC del enlace es la que autoriza la consulta
router.get("/v/:hashToken", verifyHashedCertificate);
router.get("/certificate/v/:hashToken", verifyHashedCertificate);

router.use(protect);

router.patch("/me", restrictTo("student"), updateMyStudent);

// Admin o el propio estudiante (se valida en el controlador)
router.get("/auth/:authId", getStudentByAuthId);
router.get("/:id/certificate/acceptance", getAcceptanceCertificate);
router.get("/:id/certificate/completion", getCompletionCertificate);

router.use(restrictTo("admin"));

router.post("/check-inactivity", checkInactivity);
router.post("/new", validator(studentChecks), createStudent);
router.get("/", getAllStudents);
router.route("/:id").get(getStudent).patch(updateStudent).delete(deleteStudent);

module.exports = router;
