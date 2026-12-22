
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    changePassword,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const {
    uploadProfilePicture,
    getProfile,
    updateProfile
} = require("../controllers/profileController");

const profileUpload = require("../middleware/profileUploadMiddleware");

const protect = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Verify authentication token
router.get("/verify", protect, (req, res) => {
    res.status(200).json({
        message: "Token is valid.",
        user: req.user
    });
});

// Get profile information
router.get("/profile", protect, getProfile);
// Update profile information
router.put("/profile", protect, updateProfile);

// Upload profile picture
router.put(
    "/profile-picture",
    protect,
    profileUpload.single("profilePicture"),
    uploadProfilePicture
);

// Change password
router.put("/change-password", protect, changePassword);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password", resetPassword);

module.exports = router;
