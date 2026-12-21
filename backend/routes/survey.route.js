const express = require("express");
const router = express.Router();
const { surveyChecks } = require("../validators/survey.validator");
const validator = require("../middlewares/validator");
const { protect } = require("../middlewares/auth.middleware");

const {
  createSurvey,
  getSurvey,
  getSurveyForm,
  getAllSurveys,
  updateSurvey,
  deleteSurvey,
} = require("../controllers/survey.controller.js");

router
  .route("/form/submit")
  .post(protect, validator(surveyChecks), createSurvey);
router.route("/form").get(getSurveyForm);
router.route("/").get(protect, getAllSurveys);

module.exports = router;
