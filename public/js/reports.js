// ==========================================
// AUTHENTICATION CHECK
// ==========================================

const authToken = localStorage.getItem("spendsmart-token");

if (!authToken) {
    window.location.href = "login.html";
     throw new Error("Authentication required.");
}

// Helper for protected API requests
const authFetch = async (url, options = {}) => {
    const token = localStorage.getItem("spendsmart-token");

    const response = await fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            Authorization: `Bearer ${token}`
        }
    });

    // Automatically logout if token is invalid or expired
    if (response.status === 401) {
        localStorage.removeItem("spendsmart-token");
        localStorage.removeItem("spendsmart-user");

        alert("Your session has expired. Please login again.");

        window.location.href = "login.html";

        return response;
    }

    return response;
};
let incomeExpenseChart = null;
let categoryExpenseChart = null;
let monthlyTrendChart = null;
const updateIncomeExpenseChart = (income, expense) => {
    const ctx = document.getElementById("incomeExpenseChart");

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    incomeExpenseChart = new Chart(ctx, {
        type: "bar",

        data: {
            labels: ["Income", "Expense"],

            datasets: [{
                label: "Amount (₹)",
                data: [income, expense],
                backgroundColor: ["#22c55e", "#ef4444"],
                borderRadius: 8,
                barThickness: 60
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
};
const updateCategoryExpenseChart = (transactions) => {
    const categoryTotals = {};

    transactions.forEach((transaction) => {
        if (transaction.type === "expense") {
            const category = transaction.category;

            categoryTotals[category] =
                (categoryTotals[category] || 0) + transaction.amount;
        }
    });

    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);

    const ctx = document.getElementById("categoryExpenseChart");

    if (categoryExpenseChart) {
        categoryExpenseChart.destroy();
    }

    categoryExpenseChart = new Chart(ctx, {
        type: "doughnut",

        data: {
            labels: categories,
            datasets: [{
                data: amounts,
                backgroundColor: [
                    "#6366f1",
                    "#22c55e",
                    "#f59e0b",
                    "#ef4444",
                    "#06b6d4",
                    "#a855f7",
                    "#ec4899"
                ],
                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
};
const updateMonthlyTrendChart = (transactions) => {
    const monthlyData = {};

    transactions.forEach((transaction) => {
        const date = new Date(transaction.date);

        const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
                income: 0,
                expense: 0
            };
        }

        if (transaction.type === "income") {
            monthlyData[monthKey].income += transaction.amount;
        } else if (transaction.type === "expense") {
            monthlyData[monthKey].expense += transaction.amount;
        }
    });

    const sortedMonths = Object.keys(monthlyData).sort();

    const labels = sortedMonths.map((monthKey) => {
        const [year, month] = monthKey.split("-");
        return new Date(Number(year), Number(month)).toLocaleDateString(
            "en-IN",
            { month: "short", year: "numeric" }
        );
    });

    const incomeData = sortedMonths.map(
        (monthKey) => monthlyData[monthKey].income
    );

    const expenseData = sortedMonths.map(
        (monthKey) => monthlyData[monthKey].expense
    );

    const ctx = document.getElementById("monthlyTrendChart");

    if (monthlyTrendChart) {
        monthlyTrendChart.destroy();
    }

    monthlyTrendChart = new Chart(ctx, {
        type: "line",

        data: {
            labels,
            datasets: [
                {
                    label: "Income",
                    data: incomeData,
                    borderColor: "#22c55e",
                    backgroundColor: "rgba(34, 197, 94, 0.1)",
                    tension: 0.3
                },
                {
                    label: "Expense",
                    data: expenseData,
                    borderColor: "#ef4444",
                    backgroundColor: "rgba(239, 68, 68, 0.1)",
                    tension: 0.3
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
};
const fetchReportData = async () => {
    try {
        const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");

        if (!response.ok) {
            throw new Error("Failed to fetch transactions");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error("Unable to load report data");
        }

        const transactions = result.data;
        const selectedPeriod = document.getElementById("reportPeriod").value;
const today = new Date();

const filteredTransactions = transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);

    if (selectedPeriod === "thisMonth") {
        return (
            transactionDate.getMonth() === today.getMonth() &&
            transactionDate.getFullYear() === today.getFullYear()
        );
    }

    if (selectedPeriod === "lastMonth") {
        const lastMonth = new Date(
            today.getFullYear(),
            today.getMonth() - 1,
            1
        );

        return (
            transactionDate.getMonth() === lastMonth.getMonth() &&
            transactionDate.getFullYear() === lastMonth.getFullYear()
        );
    }

    if (selectedPeriod === "thisYear") {
        return transactionDate.getFullYear() === today.getFullYear();
    }

    return true;
});

        let totalIncome = 0;
        let totalExpense = 0;

        filteredTransactions.forEach((transaction) => {
            if (transaction.type === "income") {
                totalIncome += transaction.amount;
            } else if (transaction.type === "expense") {
                totalExpense += transaction.amount;
            }
        });

        const balance = totalIncome - totalExpense;
        updateIncomeExpenseChart(totalIncome, totalExpense);
        updateCategoryExpenseChart(filteredTransactions);
        updateMonthlyTrendChart(transactions);

        document.getElementById("reportIncome").textContent =
            formatCurrency(totalIncome);

        document.getElementById("reportExpense").textContent =
            formatCurrency(totalExpense);

        document.getElementById("reportBalance").textContent =
            formatCurrency(balance);

    } catch (error) {
        console.error("Reports Error:", error.message);
    }
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
};

fetchReportData();
document.getElementById("reportPeriod").addEventListener("change", () => {
    fetchReportData();
});

// Export Financial Report
// Export Financial Report
const exportReportBtn = document.getElementById("exportReportBtn");

if (exportReportBtn) {
    exportReportBtn.addEventListener("click", async () => {
        try {
            const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");

            if (!response.ok) {
                throw new Error("Failed to fetch transactions");
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error("Unable to export report");
            }

            const transactions = result.data;

            // Get selected report period
            const selectedPeriod =
                document.getElementById("reportPeriod").value;

            const today = new Date();

            // Filter transactions
            const filteredTransactions = transactions.filter(
                (transaction) => {
                    const transactionDate = new Date(transaction.date);

                    if (selectedPeriod === "thisMonth") {
                        return (
                            transactionDate.getMonth() === today.getMonth() &&
                            transactionDate.getFullYear() === today.getFullYear()
                        );
                    }

                    if (selectedPeriod === "lastMonth") {
                        const lastMonth = new Date(
                            today.getFullYear(),
                            today.getMonth() - 1,
                            1
                        );

                        return (
                            transactionDate.getMonth() === lastMonth.getMonth() &&
                            transactionDate.getFullYear() === lastMonth.getFullYear()
                        );
                    }

                    if (selectedPeriod === "thisYear") {
                        return (
                            transactionDate.getFullYear() === today.getFullYear()
                        );
                    }

                    return true;
                }
            );

            // Calculate financial totals
            let totalIncome = 0;
            let totalExpense = 0;

            filteredTransactions.forEach((transaction) => {
                if (transaction.type === "income") {
                    totalIncome += transaction.amount;
                } else if (transaction.type === "expense") {
                    totalExpense += transaction.amount;
                }
            });

            const netBalance = totalIncome - totalExpense;

            // CSV headings
            const csvRows = [
                [
                    "No.",
                    "Title",
                    "Type",
                    "Category",
                    "Amount (INR)",
                    "Date",
                    "Description"
                ]
            ];

            // Add transaction data
            filteredTransactions.forEach((transaction, index) => {
                csvRows.push([
                    index + 1,
                    transaction.title,
                    transaction.type,
                    transaction.category,
                    transaction.amount,
                    new Date(transaction.date).toLocaleDateString("en-CA"),
                    transaction.description || "No description"
                ]);
            });

            // Add financial summary
            csvRows.push([]);
            csvRows.push(["Financial Summary"]);
            csvRows.push(["Total Income", totalIncome]);
            csvRows.push(["Total Expenses", totalExpense]);
            csvRows.push(["Net Balance", netBalance]);

            // Convert rows into CSV format
            const csvContent = csvRows
                .map((row) =>
                    row.map((value) =>
                        `"${String(value).replace(/"/g, '""')}"`
                    ).join(",")
                )
                .join("\r\n");

            // Create downloadable CSV file
            const blob = new Blob(
                ["\uFEFF" + csvContent],
                { type: "text/csv;charset=utf-8;" }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `SpendSmart-${selectedPeriod}-Report.csv`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Export Error:", error.message);
            alert("Unable to export financial report.");
        }
    });
}



// Export Financial Report as PDF
const exportPdfBtn = document.getElementById("exportPdfBtn");

if (exportPdfBtn) {
    exportPdfBtn.addEventListener("click", async () => {
        try {
            const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");

            if (!response.ok) {
                throw new Error("Failed to fetch transactions");
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error("Unable to generate PDF");
            }

            // Get selected report period
            const selectedPeriod =
                document.getElementById("reportPeriod").value;

            const today = new Date();

            // Filter transactions
            const filteredTransactions = result.data.filter(
                (transaction) => {
                    const date = new Date(transaction.date);

                    if (selectedPeriod === "thisMonth") {
                        return (
                            date.getMonth() === today.getMonth() &&
                            date.getFullYear() === today.getFullYear()
                        );
                    }

                    if (selectedPeriod === "lastMonth") {
                        const lastMonth = new Date(
                            today.getFullYear(),
                            today.getMonth() - 1,
                            1
                        );

                        return (
                            date.getMonth() === lastMonth.getMonth() &&
                            date.getFullYear() === lastMonth.getFullYear()
                        );
                    }

                    if (selectedPeriod === "thisYear") {
                        return date.getFullYear() === today.getFullYear();
                    }

                    return true;
                }
            );

            // Calculate totals
            let totalIncome = 0;
            let totalExpense = 0;

            filteredTransactions.forEach((transaction) => {
                if (transaction.type === "income") {
                    totalIncome += transaction.amount;
                } else if (transaction.type === "expense") {
                    totalExpense += transaction.amount;
                }
            });

            const netBalance = totalIncome - totalExpense;

            // Create PDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Report period label
            const periodLabels = {
                thisMonth: "This Month",
                lastMonth: "Last Month",
                thisYear: "This Year",
                allTime: "All Time"
            };

            // PDF heading
            doc.setFontSize(20);
            doc.text("SpendSmart - Financial Report", 14, 20);

            doc.setFontSize(11);
            doc.text(
                `Report Period: ${periodLabels[selectedPeriod]}`,
                14,
                30
            );

            doc.text(
                `Generated On: ${today.toLocaleDateString("en-IN")}`,
                14,
                37
            );

            // Financial summary
            doc.setFontSize(14);
            doc.text("Financial Summary", 14, 50);

            doc.setFontSize(11);
            doc.text(
                `Total Income: Rs. ${totalIncome.toLocaleString("en-IN")}`,
                14,
                60
            );

            doc.text(
                `Total Expenses: Rs. ${totalExpense.toLocaleString("en-IN")}`,
                14,
                68
            );

            doc.text(
                `Net Balance: Rs. ${netBalance.toLocaleString("en-IN")}`,
                14,
                76
            );

            // Transaction details
            doc.setFontSize(14);
            doc.text("Transaction Details", 14, 92);

            const tableRows = filteredTransactions.map(
                (transaction, index) => [
                    index + 1,
                    transaction.title,
                    transaction.type,
                    transaction.category,
                    transaction.amount.toLocaleString("en-IN"),
                    new Date(transaction.date).toLocaleDateString("en-IN")
                ]
            );

            // Check AutoTable plugin
            if (typeof doc.autoTable !== "function") {
                throw new Error("PDF table plugin is not loaded");
            }

            doc.autoTable({
                startY: 98,
                head: [[
                    "No.",
                    "Title",
                    "Type",
                    "Category",
                    "Amount (INR)",
                    "Date"
                ]],
                body: tableRows,
                theme: "grid",
                styles: {
                    fontSize: 8,
                    cellPadding: 3
                },
                headStyles: {
                    fillColor: [79, 70, 229]
                }
            });

            // Download PDF
            doc.save(`SpendSmart-${selectedPeriod}-Report.pdf`);

        } catch (error) {
            console.error("PDF Export Error:", error);
            alert("Unable to download PDF. Please try again.");
        }
    });
}

// Mobile Sidebar Toggle
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const sidebarOverlay = document.getElementById("sidebarOverlay");

if (sidebar && menuToggle && sidebarOverlay) {

    const closeSidebar = () => {
        sidebar.classList.remove("open");
        sidebarOverlay.classList.remove("active");
    };

    menuToggle.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("open");
        sidebarOverlay.classList.toggle("active", isOpen);
    });

    sidebarOverlay.addEventListener("click", closeSidebar);

    sidebar.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", closeSidebar);
    });
}
