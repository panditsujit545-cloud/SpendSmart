
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getBudgets,
    createBudget,
    updateBudget,
    deleteBudget
} = require("../controllers/budgetController");

// Protected budget routes
router.get("/", protect, getBudgets);
router.post("/", protect, createBudget);
router.put("/:id", protect, updateBudget);
router.delete("/:id", protect, deleteBudget);

module.exports = router;
