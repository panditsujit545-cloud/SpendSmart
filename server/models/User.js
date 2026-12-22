
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        phone: {
            type: String,
            trim: true,
            default: ""
        },

        // User profile picture URL
        profilePicture: {
            type: String,
            default: null
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        // Password reset token (hashed)
        resetPasswordToken: {
            type: String,
            default: null,
            select: false
        },

        // Password reset token expiration
        resetPasswordExpires: {
            type: Date,
            default: null,
            select: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
