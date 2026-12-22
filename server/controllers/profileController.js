
const User = require("../models/User");
const fs = require("fs");
const path = require("path");

// ==========================================
// UPLOAD PROFILE PICTURE
// ==========================================

const uploadProfilePicture = async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a profile picture."
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {

            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Delete previous uploaded picture
        if (user.profilePicture) {

            const oldPicturePath = path.join(
                __dirname,
                "../../public",
                user.profilePicture.replace(/^\/+/, "")
            );

            const uploadDirectory = path.resolve(
                __dirname,
                "../../public/uploads/profiles"
            );

            const resolvedOldPath = path.resolve(oldPicturePath);

            if (
                resolvedOldPath.startsWith(uploadDirectory + path.sep) &&
                fs.existsSync(resolvedOldPath)
            ) {
                fs.unlinkSync(resolvedOldPath);
            }
        }

        // Save new picture URL
        user.profilePicture =
            `/uploads/profiles/${req.file.filename}`;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile picture uploaded successfully.",
            profilePicture: user.profilePicture
        });

    } catch (error) {

        console.error("Profile Picture Error:", error);

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: "Failed to upload profile picture."
        });
    }
};


// ==========================================
// GET PROFILE INFORMATION
// ==========================================

const getProfile = async (req, res) => {

    try {

        const user = await User.findById(req.user.id).select(
            "name email phone profilePicture createdAt"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {

        console.error("Get Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve profile."
        });
    }
};


// ==========================================
// UPDATE PROFILE INFORMATION
// ==========================================

const updateProfile = async (req, res) => {

    try {

        const { name, email, phone } = req.body;

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            !name.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid profile information."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Find logged-in user
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Check whether email belongs to another account
        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.user.id }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email address is already registered."
            });
        }

        // Update profile information
        user.name = name.trim();
        user.email = normalizedEmail;
        user.phone = phone.trim();

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profilePicture: user.profilePicture
            }
        });

    } catch (error) {

        console.error("Update Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
};


module.exports = {
    uploadProfilePicture,
    getProfile,
    updateProfile
};
