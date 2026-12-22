
const Transaction = require("../models/Transaction");

// GET: Fetch logged-in user's transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            user: req.user.id
        }).sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// POST: Create a new transaction
const createTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.create({
            title: req.body.title,
            amount: req.body.amount,
            type: req.body.type,
            category: req.body.category,
            description: req.body.description,
            date: req.body.date,
            user: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Transaction created successfully",
            data: transaction
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// PUT: Update logged-in user's transaction
const updateTransaction = async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "amount",
            "type",
            "category",
            "description",
            "date"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });
        if (Object.keys(updates).length === 0) {
    return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update."
    });
}

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Transaction updated successfully",
            data: transaction
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE: Remove logged-in user's transaction
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Transaction deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
};
