
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

const getDashboardStats = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        // All-time statistics for dashboard cards
        const stats = await Transaction.aggregate([
            {
                $match: {
                    user: userId
                }
            },
            {
                $group: {
                    _id: null,

                    totalIncome: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    totalExpense: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    totalTransactions: {
                        $sum: 1
                    }
                }
            }
        ]);

        const result = stats[0] || {
            totalIncome: 0,
            totalExpense: 0,
            totalTransactions: 0
        };

        const balance = result.totalIncome - result.totalExpense;

        // Selected chart period: 7, 30, or 90 days
        const allowedPeriods = [7, 30, 90];
        const requestedPeriod = Number(req.query.period);

        const period = allowedPeriods.includes(requestedPeriod)
            ? requestedPeriod
            : 30;

        const endDate = new Date();

        const startDate = new Date();
        startDate.setUTCHours(0, 0, 0, 0);
        startDate.setUTCDate(startDate.getUTCDate() - (period - 1));

        // Financial activity grouped by date
        const financialActivity = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    date: {
                        $gte: startDate,
                        $lte: endDate
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$date",
                            timezone: "Asia/Kolkata"
                        }
                    },

                    income: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    expense: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amount",
                                0
                            ]
                        }
                    }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    income: 1,
                    expense: 1
                }
            }
        ]);

        // Expense totals grouped by category
        const expenseCategories = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    type: "expense",
                    date: {
                        $gte: startDate,
                        $lte: endDate
                    }
                }
            },
            {
                $group: {
                    _id: "$category",
                    amount: {
                        $sum: "$amount"
                    }
                }
            },
            {
                $sort: {
                    amount: -1
                }
            },
            {
                $project: {
                    _id: 0,
                    category: "$_id",
                    amount: 1
                }
            }
        ]);

        res.status(200).json({
            success: true,

            data: {
                // Existing all-time dashboard statistics
                totalIncome: result.totalIncome,
                totalExpense: result.totalExpense,
                totalBalance: balance,
                totalSavings: balance,
                totalTransactions: result.totalTransactions,

                // New period-based chart data
                financialActivity,
                expenseCategories
            }
        });

    } catch (error) {
        console.error("Dashboard Statistics Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics."
        });
    }
};

module.exports = { getDashboardStats };
