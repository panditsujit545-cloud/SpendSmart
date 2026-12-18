
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");

// Protected transaction routes
router.get("/", protect, getTransactions);
router.post("/", protect, createTransaction);
router.put("/:id", protect, updateTransaction);
router.delete("/:id", protect, deleteTransaction);

module.exports = router;
