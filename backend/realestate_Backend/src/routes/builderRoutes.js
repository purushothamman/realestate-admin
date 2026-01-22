const express = require("express");
const router = express.Router();
const { protect, allow } = require("../middlewares/authMiddleware");
const controller = require("../controllers/builderController");

router.use(protect, allow("admin"));

router.get("/", controller.getBuilders);
router.patch("/:builderId/approve", controller.approveBuilderKyc);
router.patch("/:builderId/reject", controller.rejectBuilderKyc);
router.patch("/:userId/block", controller.blockBuilder);
router.patch("/:userId/unblock", controller.unblockBuilder);

module.exports = router;
