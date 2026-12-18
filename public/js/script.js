
// ==========================================
// SpendSmart - Main JavaScript
// ==========================================


// ==========================================
// AUTHENTICATION CHECK
// ==========================================

const authToken = localStorage.getItem("spendsmart-token");

// Redirect users who are not logged in
if (!authToken) {
    window.location.href = "pages/login.html";
}

// Helper function for protected API requests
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

        window.location.href = "pages/login.html";

        return response;
    }

    return response;
};

// 1. Display Current Date
const currentDate = document.getElementById("currentDate");

if (currentDate) {
    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// 2. Mobile Sidebar Toggle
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

// Restore saved theme
if (localStorage.getItem("spendsmart-theme") === "dark") {
    document.body.classList.add("dark-mode");

    if (themeToggle) {
        themeToggle.innerHTML = '<i data-lucide="sun"></i> Light Mode';
    }
}


// 4. Financial Activity Chart
const expenseChartCanvas = document.getElementById("expenseChart");

if (expenseChartCanvas && window.Chart) {
    new Chart(expenseChartCanvas, {
        type: "line",
        data: {
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            datasets: [
                {
                    label: "Income",
                    data: [25000, 30000, 28000, 35000, 32000, 40000],
                    // Income
                    borderColor: "#36BFA6",
                    backgroundColor: "rgba(54, 191, 166, 0.12)",
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                },
                {
                    label: "Expenses",
                    data: [12000, 15000, 18000, 14000, 20000, 17000],
                    borderColor: "#FF8A80",
                    backgroundColor: "rgba(255, 138, 128, 0.12)",
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                    duration: 1000,
                    easing: "easeInOutQuart"
                },
           plugins: {
                legend: {
                    position: "top",
                    labels: {
                        font: {
                            family: "Inter",
                            size: 12,
                            weight: "600"
                        },
                        usePointStyle: true,
                        boxWidth: 8,
                        color: document.body.classList.contains("dark-mode")
                        ? "#C0BAD4"
                        : "#716D85",
                    }
                },
                 tooltip: {
                    backgroundColor: document.body.classList.contains("dark-mode")
                        ? "#1E293B"
                        : "#FFFFFF",
                    titleColor: document.body.classList.contains("dark-mode")
                        ? "#F8FAFC"
                        : "#252044",
                    bodyColor: document.body.classList.contains("dark-mode")
                        ? "#C0BAD4"
                        : "#716D85",
                    borderColor: document.body.classList.contains("dark-mode")
                        ? "#334155"
                        : "#E2E8F0",
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: document.body.classList.contains("dark-mode")
                            ? "#C0BAD4"
                            : "#716D85",
                        font: {
                            family: "Inter",
                            size: 11,
                            weight: "500"
                        },
                        callback: (value) => "₹" + value.toLocaleString("en-IN")
                    },
                    grid: {
                        color: document.body.classList.contains("dark-mode")
                            ? "rgba(192, 186, 212, 0.07)"
                            : "rgba(113, 109, 133, 0.08)",
                        drawBorder: false,
                        tickLength: 0
                    }
                },
                x: {
                    ticks: {
                        color: "#918AA8",
                        font: {
                            family: "Inter",
                            size: 11,
                            weight: "500"
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}


// 5. Category Expense Chart
const categoryChartCanvas = document.getElementById("categoryChart");

if (categoryChartCanvas && window.Chart) {
    new Chart(categoryChartCanvas, {
        type: "doughnut",
        data: {
            labels: ["Food", "Travel", "Shopping", "Bills", "Others"],
            datasets: [{
                data: [4500, 2500, 3000, 2000, 1500],
               backgroundColor: [
                    "#6C63FF",
                    "#36BFA6",
                    "#F4B860",
                    "#FF8A80",
                    "#A78BFA"
                ],
                borderWidth: 0,
                hoverOffset: 8,
                spacing: 3,
                borderRadius: 6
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
            cutout: "75%",
            radius: "92%",
             elements: {
                arc: {
                    borderWidth: 2,
                    borderColor: document.body.classList.contains("dark-mode")
                        ? "#151F32"
                        : "#FFFFFF",
                    hoverOffset: 10
                }
            },
        }
    });
}


// 6. Category Legend
const categoryLegend = document.getElementById("categoryLegend");

if (categoryLegend) {
            const categories = [
                { name: "Food", amount: 4500, color: "#6C63FF" },
                { name: "Travel", amount: 2500, color: "#36BFA6" },
                { name: "Shopping", amount: 3000, color: "#F4B860" },
                { name: "Bills", amount: 2000, color: "#FF8A80" },
                { name: "Others", amount: 1500, color: "#A78BFA" }
            ];
    categoryLegend.innerHTML = categories.map(category => `
        <div class="legend-item">
            <span class="legend-color" style="background:${category.color}"></span>
            <span>${category.name}</span>
            <strong>₹${category.amount.toLocaleString("en-IN")}</strong>
        </div>
    `).join("");
}


// 7. Initialize Lucide Icons
if (window.lucide) {
    lucide.createIcons();
}


// ==========================================
// 8. Fetch Dashboard Statistics from Backend
// ==========================================

const fetchDashboardStats = async () => {
    try {
        const response = await authFetch("/api/dashboard/stats");

        if (!response.ok) {
            throw new Error("Failed to fetch dashboard statistics");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error("Dashboard API returned an error");
        }

        const stats = result.data;

        // Update dashboard cards
        document.getElementById("totalBalance").textContent =
            formatCurrency(stats.totalBalance);

        document.getElementById("totalIncome").textContent =
            formatCurrency(stats.totalIncome);

        document.getElementById("totalExpense").textContent =
            formatCurrency(stats.totalExpense);

        document.getElementById("totalSavings").textContent =
            formatCurrency(stats.totalSavings);

    } catch (error) {
        console.error("Dashboard Error:", error.message);
    }
};


// Format amounts in Indian Rupees
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
};


// Load dashboard data
fetchDashboardStats();


// ==========================================
// 9. Fetch Recent Transactions
// ==========================================


const fetchRecentTransactions = async () => {
    try {
       const response = await authFetch("/api/transactions");

        if (!response.ok) {
            throw new Error("Failed to fetch transactions");
        }

        const result = await response.json();

        const transactionList = document.getElementById("transactionList");

        if (!transactionList) return;

        // Get selected filter
        const filterValue = document.getElementById("transactionFilter").value;

        // Apply income/expense filter
        const searchValue = document
    .getElementById("transactionSearch")
    .value.toLowerCase()
    .trim();

const filteredTransactions = result.data.filter(transaction => {

    const matchesType =
        filterValue === "all" || transaction.type === filterValue;

    const matchesSearch =
        transaction.title.toLowerCase().includes(searchValue) ||
        transaction.category.toLowerCase().includes(searchValue);

    return matchesType && matchesSearch;
});

        if (filteredTransactions.length === 0) {
            transactionList.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding:25px;">
                        No transactions found.
                    </td>
                </tr>
            `;
            return;
        }

        
        transactionList.innerHTML = filteredTransactions.slice(0, 5).map(transaction => `
            <tr>
                <td>${escapeHTML(transaction.title)}</td>
                <td>${escapeHTML(transaction.category)}</td>
                <td>${new Date(transaction.date).toLocaleDateString("en-IN")}</td>
              <td class="${transaction.type === "income" ? "income-amount" : "expense-amount"}">
                    ${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}
                </td>
                <td>${transaction.type === "income" ? "Income" : "Expense"}</td>
                <td>${escapeHTML(transaction.description || "No remark")}</td>
                
                <td>
                    <button
                        class="transaction-edit-btn"
                        data-id="${transaction._id}"
                        type="button"
                    >
                        Edit
                    </button>

                    <button
                        class="transaction-delete-btn"
                        data-id="${transaction._id}"
                        type="button"
                    >
                        Delete
                    </button>
                </td>

            </tr>
        `).join("");
    } catch (error) {
        console.error("Transaction Error:", error.message);
    }
};



// Prevent HTML injection when displaying transaction text
const escapeHTML = (value) => {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
};


// Load recent transactions
fetchRecentTransactions();


// ================= TRANSACTION MODAL =================

const transactionModal = document.getElementById("transactionModal");
const addTransactionBtn = document.getElementById("addTransactionBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");

// Open modal
addTransactionBtn.addEventListener("click", () => {
    transactionModal.classList.add("active");
});

// Close modal
const closeTransactionModal = () => {
    transactionModal.classList.remove("active");
};

closeModalBtn.addEventListener("click", closeTransactionModal);
cancelModalBtn.addEventListener("click", closeTransactionModal);

// Close modal when clicking outside
transactionModal.addEventListener("click", (event) => {
    if (event.target === transactionModal) {
        closeTransactionModal();
    }
});

// Close modal with Escape key
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeTransactionModal();
    }
});


// Set today's date in the transaction form
const transactionDateInput = document.getElementById("transactionDate");

transactionDateInput.value = new Date().toISOString().split("T")[0];



// ================= SAVE TRANSACTION =================

const transactionForm = document.getElementById("transactionForm");

transactionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const transactionData = {
        title: document.getElementById("transactionTitle").value.trim(),
        amount: Number(document.getElementById("transactionAmount").value),
        type: document.getElementById("transactionType").value,
        category: document.getElementById("transactionCategory").value.trim(),
        date: document.getElementById("transactionDate").value,
        description: document.getElementById("transactionDescription").value.trim()
    };

    try {
        
        const url = editingTransactionId
            ? `/api/transactions/${editingTransactionId}`
            : "/api/transactions";

        const method = editingTransactionId ? "PUT" : "POST";
        const response = await authFetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transactionData)
        });


        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to save transaction");
        }

        
                alert(
                    editingTransactionId
                        ? "Transaction updated successfully!"
                        : "Transaction added successfully!"
                );

                editingTransactionId = null;

                transactionForm.reset();

                document.querySelector(".modal-header h2").textContent = "Add Transaction";

                document.querySelector(
                    "#transactionForm button[type='submit']"
                ).textContent = "Save Transaction";

        transactionDateInput.value = new Date().toISOString().split("T")[0];

        closeTransactionModal();

        // Refresh dashboard data
        fetchDashboardStats();
        fetchRecentTransactions();

    } catch (error) {
        console.error("Save Transaction Error:", error.message);
        alert(error.message);
    }
});



// Filter transactions when selection changes
const transactionFilter = document.getElementById("transactionFilter");

transactionFilter.addEventListener("change", () => {
    fetchRecentTransactions();
});



// ================= TRANSACTION SEARCH =================

const transactionSearch = document.getElementById("transactionSearch");

transactionSearch.addEventListener("input", () => {
    fetchRecentTransactions();
});


// ================= EDIT TRANSACTION =================

let editingTransactionId = null;

document.getElementById("transactionList").addEventListener("click", async (event) => {

    const editButton = event.target.closest(".transaction-edit-btn");

    if (!editButton) return;

    editingTransactionId = editButton.dataset.id;

    try {
        const response = await authFetch("/api/transactions");

        if (!response.ok) {
            throw new Error("Failed to fetch transaction");
        }

        const result = await response.json();

        const transaction = result.data.find(
            item => item._id === editingTransactionId
        );

        if (!transaction) {
            throw new Error("Transaction not found");
        }

        // Fill the existing form
        document.getElementById("transactionTitle").value = transaction.title;
        document.getElementById("transactionAmount").value = transaction.amount;
        document.getElementById("transactionType").value = transaction.type;
        document.getElementById("transactionCategory").value = transaction.category;
        document.getElementById("transactionDate").value =
            new Date(transaction.date).toISOString().split("T")[0];
        document.getElementById("transactionDescription").value =
            transaction.description || "";

        // Change modal heading and button text
        document.querySelector(".modal-header h2").textContent = "Edit Transaction";

        document.querySelector(
            "#transactionForm button[type='submit']"
        ).textContent = "Update Transaction";

        transactionModal.classList.add("active");

    } catch (error) {
        console.error("Edit Transaction Error:", error.message);
        alert(error.message);
    }
});



// ================= DELETE TRANSACTION =================

document.getElementById("transactionList").addEventListener("click", async (event) => {

    const deleteButton = event.target.closest(".transaction-delete-btn");

    if (!deleteButton) return;

    const transactionId = deleteButton.dataset.id;

    // Ask for confirmation
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
        const response = await authFetch(`/api/transactions/${transactionId}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to delete transaction");
        }

        alert("Transaction deleted successfully!");

        // Refresh dashboard
        fetchDashboardStats();
        fetchRecentTransactions();

    } catch (error) {
        console.error("Delete Transaction Error:", error.message);
        alert(error.message);
    }
});

