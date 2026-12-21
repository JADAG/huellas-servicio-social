const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const {
    getAllQuickActivities,
    createQuickActivity,
    updateQuickActivity,
    deleteQuickActivity,
    publishQuickActivity,
  } = require("../controllers/quickActivity.controller");

const router = express.Router();

router.use(protect);
router.use(restrictTo("admin"));

router.route("/").get(getAllQuickActivities).post(createQuickActivity);
router.post("/:id/publish", publishQuickActivity);

router
  .route("/:id")
  .patch(updateQuickActivity)
  .delete(deleteQuickActivity);

module.exports = router;