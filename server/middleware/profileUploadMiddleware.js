
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Profile picture storage directory
const uploadDirectory = path.join(
    __dirname,
    "../../public/uploads/profiles"
);

// Create directory if it doesn't exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, {
        recursive: true
    });
}

// Configure image storage
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {

        const extensionMap = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp"
        };

        const extension = extensionMap[file.mimetype];

        const filename =
            `${crypto.randomUUID()}${extension}`;

        cb(null, filename);
    }
});

// Allow only supported image formats
const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new Error("Only JPG, PNG and WebP images are allowed.")
        );
    }
};

// Initialize Multer
const uploadProfilePicture = multer({

    storage: storage,

    limits: {
        fileSize: 1.5 * 1024 * 1024
    },

    fileFilter: fileFilter

});

module.exports = uploadProfilePicture;
