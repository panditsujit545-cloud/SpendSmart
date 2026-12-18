
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const transporter = require("../config/email");

// ==========================================
// REGISTER USER
// ==========================================

exports.registerUser = async (req, res) => {
    try {
        const { name, password } = req.body;
        const email = req.body.email?.trim().toLowerCase();

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters."
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Registration failed."
        });
    }
};


// ==========================================
// LOGIN USER
// ==========================================

exports.loginUser = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password."
            });
        }

        // Explicitly retrieve hidden password
        const user = await User.findOne({ email })
            .select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed."
        });
    }
};


// ==========================================
// CHANGE PASSWORD
// ==========================================

exports.changePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "Please fill in all password fields."
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: "New password must be at least 6 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "New passwords do not match."
            });
        }

        // Explicitly retrieve hidden password
        const user = await User.findById(req.user.id)
            .select("+password");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Current password is incorrect."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from your current password."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        res.status(200).json({
            message: "Password changed successfully!"
        });

    } catch (error) {
        console.error("Change password error:", error);

        res.status(500).json({
            message: "Password change failed."
        });
    }
};


// ==========================================
// FORGOT PASSWORD
// ==========================================

exports.forgotPassword = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email address."
            });
        }

        const user = await User.findOne({ email });

        const successMessage =
            "If an account exists with this email, a reset link will be sent.";

        if (!user) {
            return res.status(200).json({
                message: successMessage
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const resetLink =
            `${process.env.APP_URL}/pages/reset-password.html?token=${resetToken}`;

        await transporter.sendMail({
            from: {
                name: process.env.EMAIL_FROM_NAME || "SpendSmart",
                address: process.env.EMAIL_FROM
            },

            to: user.email,

            subject: "Reset Your SpendSmart Password",

            html: `
                <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px;">

                    <h2 style="color: #6c63ff;">SpendSmart</h2>

                    <h3>Password Reset Request</h3>

                    <p>Hello ${user.name},</p>

                    <p>
                        We received a request to reset your SpendSmart
                        account password.
                    </p>

                    <p>
                        Click the button below to create a new password.
                    </p>

                    <a href="${resetLink}"
                       style="
                           display: inline-block;
                           padding: 13px 22px;
                           background: #6c63ff;
                           color: white;
                           text-decoration: none;
                           border-radius: 8px;
                           font-weight: bold;
                       ">
                        Reset Password
                    </a>

                    <p style="margin-top: 25px;">
                        This link expires in 15 minutes and can only
                        be used once.
                    </p>

                    <p>
                        If you did not request this reset, you can
                        safely ignore this email.
                    </p>

                    <p>SpendSmart Team</p>

                </div>
            `
        });

        res.status(200).json({
            message: successMessage
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        res.status(500).json({
            message: "Unable to process your request. Please try again later."
        });
    }
};


// ==========================================
// RESET PASSWORD
// ==========================================

exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword, confirmPassword } = req.body;

        if (!token || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Explicitly retrieve hidden security fields
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select("+password +resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({
                message: "Reset link is invalid or expired."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully! Please log in."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        res.status(500).json({
            message: "Password reset failed."
        });
    }
};
