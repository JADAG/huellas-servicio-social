const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const {
  createActivity,
  getActivity,
  getAllActivities,
  updateActivity,
  deleteActivity,
  assignActivity,
  updateParticipationStatus,
  cancelActivityRegistration,
  getActivityParticipants,
} = require("../controllers/activity.controller");

const router = express.Router();

router.use(protect);

router.route("/").get(getAllActivities).post(restrictTo("admin"), createActivity);
router.route("/:id/assign").post(assignActivity);
router.route("/:id/participants").get(getActivityParticipants);
router
  .route("/:id/cancel-registration")
  .patch(cancelActivityRegistration);
router
  .route("/:id/participants/:studentId")
  .patch(restrictTo("admin"), updateParticipationStatus);
router.route("/:id")
  .get(getActivity)
  .patch(restrictTo("admin"), updateActivity)
  .delete(restrictTo("admin"), deleteActivity);

module.exports = router;
