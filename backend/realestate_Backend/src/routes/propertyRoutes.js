const express = require("express")
const router = express.Router()
const { protect, allow } = require("../middlewares/authMiddleware")
const property = require("../controllers/propertyController")


router.post("/", protect,
    allow("builder", "agent", "admin"),
    property.createProperty


)

router.get("/", property.getVerifiedProperties)

// Admin routes
router.get("/admin/all", protect, allow("admin"), property.getAllProperties)
router.patch("/:id/status", protect, allow("admin"), property.updatePropertyStatus)

module.exports = router
