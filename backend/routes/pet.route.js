const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const {
  createPet,
  getPet,
  getAllPets,
  updatePet,
  deletePet,
} = require("../controllers/pet.controller");

const router = express.Router();

router.use(protect);

router.route("/").get(restrictTo("admin"), getAllPets).post(restrictTo("admin"), createPet);
router.route("/:id")
  .get(getPet)
  .patch(restrictTo("admin"), updatePet)
  .delete(restrictTo("admin"), deletePet);

module.exports = router;
