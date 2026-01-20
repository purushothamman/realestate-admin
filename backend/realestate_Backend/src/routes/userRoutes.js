const express = require("express")
const router = express.Router()
const { protect, allow } = require("../middlewares/authMiddleware")
const userController = require("../controllers/userController")

// Get all users - admin only
router.get("/", protect, allow("admin"), userController.getUsers)
router.patch(
    "/:id/block",
    protect,
    allow("admin"),
    userController.updateUserBlockStatus
);
module.exports = router
