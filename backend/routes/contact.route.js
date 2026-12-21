const express = require("express");
const { contactChecks } = require("../validators/contact.validator");
const validator = require("../middlewares/validator");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const router = express.Router();

const {
  createContact,
  getContact,
  getAllContacts,
  updateContact,
  deleteContact,
} = require("../controllers/contact.controller");

router.post("/", protect, validator(contactChecks), createContact);
router.get("/", protect, restrictTo("admin"), getAllContacts);
router.route("/:id")
  .all(protect, restrictTo("admin"))
  .get(getContact)
  .patch(updateContact)
  .delete(deleteContact);

module.exports = router;
