const express = require("express")
const router = express.Router()
const { protect, allow } = require("../middlewares/authMiddleware")
const builderController = require("../controllers/builderController")

// All routes require admin authentication
router.get("/", protect, allow("admin"), builderController.getBuilders)
router.patch("/:id/status", protect, allow("admin"), builderController.updateBuilderStatus)
router.patch("/:id/kyc", protect, allow("admin"), builderController.updateKycStatus)

module.exports = router
