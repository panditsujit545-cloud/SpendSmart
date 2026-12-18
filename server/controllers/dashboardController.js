
const Transaction = require("../models/Transaction");

const getDashboardStats = async (req, res) => {
    try {
        // Fetch only logged-in user's transactions
        const transactions = await Transaction.find({
            user: req.user.id
        });

        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach((transaction) => {
            if (transaction.type === "income") {
                totalIncome += transaction.amount;
            } else if (transaction.type === "expense") {
                totalExpense += transaction.amount;
            }
        });

        const balance = totalIncome - totalExpense;

        res.status(200).json({
            success: true,
            data: {
                totalIncome,
                totalExpense,
                totalBalance: balance,
                totalSavings: balance,
                totalTransactions: transactions.length
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getDashboardStats };
