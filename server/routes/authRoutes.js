
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    changePassword,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Change password (protected)
router.put("/change-password", protect, changePassword);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password", resetPassword);

module.exports = router;

// Verify authentication token
router.get("/verify", protect, (req, res) => {
    res.status(200).json({
        message: "Token is valid.",
        user: req.user
    });
});