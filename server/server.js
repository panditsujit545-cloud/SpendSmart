const dotenv = require("dotenv");
const cors = require("cors");
// Load environment variables FIRST
dotenv.config();

const express = require("express");
const path = require("path");

const connectDB = require("./config/db");

const transactionRoutes = require("./routes/transactionRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");
const helmet = require("helmet");

// Initialize Express
const app = express();


app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: {
        policy: "cross-origin"
    }
}));

app.use(cors({
    origin: [
        "http://localhost:5000",
        "https://spendsmart-frontend-omvs.onrender.com"
    ]
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
// API Routes
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`SpendSmart server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
