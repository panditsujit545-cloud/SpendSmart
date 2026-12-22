
const Budget = require("../models/Budget");

// GET: Fetch logged-in user's budgets
const getBudgets = async (req, res) => {
    try {
        const budgets = await Budget.find({
            user: req.user.id
        }).sort({ year: -1, month: -1 });

        res.status(200).json({
            success: true,
            count: budgets.length,
            data: budgets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// POST: Create a new budget
const createBudget = async (req, res) => {
    try {
        const budget = await Budget.create({
            category: req.body.category,
            limit: req.body.limit,
            month: req.body.month,
            year: req.body.year,
            user: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Budget created successfully",
            data: budget
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// PUT: Update logged-in user's budget
const updateBudget = async (req, res) => {
    try {
        const allowedFields = ["category", "limit", "month", "year"];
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

        const budget = await Budget.findOneAndUpdate(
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

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: "Budget not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Budget updated successfully",
            data: budget
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE: Remove logged-in user's budget
const deleteBudget = async (req, res) => {
    try {
        const budget = await Budget.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: "Budget not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Budget deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getBudgets,
    createBudget,
    updateBudget,
    deleteBudget
};
