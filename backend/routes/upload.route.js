const express = require("express");
const multer = require("multer");
const { uploadFiles, getFile, deleteFile, } = require("../controllers/upload.controller");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});
router.use(protect);

router.post("/", upload.array("files", 10), uploadFiles);
router.get("/:fileId", getFile);
router.delete("/:fileId", restrictTo("admin"), deleteFile);
module.exports = router;
