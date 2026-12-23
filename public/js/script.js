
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
    throw new Error("Authentication required.");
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


// ==========================================
// DASHBOARD PROFILE AVATAR
// ==========================================

const dashboardUser = JSON.parse(
    localStorage.getItem("spendsmart-user") || "null"
);

const dashboardProfileKey =
    `spendsmart-profile-${dashboardUser?.id}`;

const dashboardSavedProfile = JSON.parse(
    localStorage.getItem(dashboardProfileKey) || "{}"
);

const dashboardAvatarInitial = document.getElementById(
    "dashboardAvatarInitial"
);

const dashboardAvatarImage = document.getElementById(
    "dashboardAvatarImage"
);

const dashboardProfileAvatar = document.getElementById(
    "dashboardProfileAvatar"
);

let dashboardName =
    dashboardUser?.name ||
    dashboardSavedProfile.name ||
    "";

// Display initial immediately.
function updateDashboardAvatar(name, picture) {

    dashboardName = name || "SpendSmart User";

    if (dashboardAvatarInitial) {
        dashboardAvatarInitial.textContent =
            dashboardName.trim().charAt(0).toUpperCase() || "S";
    }

    if (dashboardProfileAvatar) {
        dashboardProfileAvatar.title = dashboardName;

        dashboardProfileAvatar.setAttribute(
            "aria-label",
            `Go to ${dashboardName}'s profile`
        );
    }

    if (dashboardAvatarImage && dashboardAvatarInitial) {

        if (picture) {

            dashboardAvatarImage.onload = () => {
                dashboardAvatarImage.hidden = false;
                dashboardAvatarInitial.hidden = true;
            };

            dashboardAvatarImage.onerror = () => {
                dashboardAvatarImage.removeAttribute("src");
                dashboardAvatarImage.hidden = true;
                dashboardAvatarInitial.hidden = false;
            };

            dashboardAvatarImage.src = picture.startsWith("http")
                ? picture
                : new URL(
                    picture,
                    "https://spendsmart-mrj1.onrender.com"
                ).href;

        } else {

            dashboardAvatarImage.removeAttribute("src");
            dashboardAvatarImage.hidden = true;
            dashboardAvatarInitial.hidden = false;

        }
    }
}

updateDashboardAvatar(dashboardName, null);

// Retrieve latest profile information from backend.
async function loadDashboardProfile() {

    try {

        const response = await fetch("https://spendsmart-mrj1.onrender.com/api/auth/profile", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("spendsmart-token")}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load dashboard profile.");
        }

        const result = await response.json();

        if (!result.success || !result.data) {
            throw new Error("Invalid profile response.");
        }

        const serverProfile = result.data;

        // Update name and email in browser storage.
        if (dashboardUser) {

            dashboardUser.name = serverProfile.name;
            dashboardUser.email = serverProfile.email;

            localStorage.setItem(
                "spendsmart-user",
                JSON.stringify(dashboardUser)
            );
        }

        // Update saved profile information.
        const updatedProfile = {
            ...dashboardSavedProfile,
            name: serverProfile.name,
            email: serverProfile.email,
            phone: serverProfile.phone || ""
        };

        localStorage.setItem(
            dashboardProfileKey,
            JSON.stringify(updatedProfile)
        );

        // Update dashboard name, initial and picture.
        updateDashboardAvatar(
            serverProfile.name,
            serverProfile.profilePicture
        );

    } catch (error) {

        console.error(
            "Dashboard Profile Loading Error:",
            error
        );

    }
}

loadDashboardProfile();

// ==========================================
// CURRENT DATE
// ==========================================

const currentDate = document.getElementById("currentDate");

if (currentDate) {

    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


// ==========================================
// 2. MOBILE SIDEBAR TOGGLE
// ==========================================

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


// ==========================================
// 3. RESTORE SAVED THEME
// ==========================================

if (localStorage.getItem("spendsmart-theme") === "dark") {
    document.body.classList.add("dark-mode");

    const savedThemeToggle = document.getElementById("themeToggle");

    if (savedThemeToggle) {
        savedThemeToggle.innerHTML = '<i data-lucide="sun"></i> Light Mode';
    }
}


// ==========================================
// 4. DASHBOARD CHARTS
// ==========================================

const expenseChartCanvas = document.getElementById("expenseChart");
const categoryChartCanvas = document.getElementById("categoryChart");

const categoryLegend = document.getElementById("categoryLegend");
const chartPeriod = document.getElementById("chartPeriod");

const categoryColors = [
    "#6C63FF",
    "#36BFA6",
    "#F4B860",
    "#FF8A80",
    "#A78BFA",
    "#60A5FA",
    "#F472B6",
    "#A3E635",
    "#FB923C",
    "#2DD4BF"
];

let expenseChart = null;
let categoryChart = null;


// ==========================================
// FINANCIAL ACTIVITY CHART
// ==========================================

if (expenseChartCanvas && window.Chart) {

    expenseChart = new Chart(expenseChartCanvas, {
        type: "line",

        data: {
            labels: [],

            datasets: [
                {
                    label: "Income",
                    data: [],

                    borderColor: "#36BFA6",
                    backgroundColor: "rgba(54, 191, 166, 0.12)",

                    tension: 0.4,
                    fill: true,

                    borderWidth: 3,
                    pointRadius: 3,
                    pointHoverRadius: 6
                },

                {
                    label: "Expenses",
                    data: [],

                    borderColor: "#FF8A80",
                    backgroundColor: "rgba(255, 138, 128, 0.12)",

                    tension: 0.4,
                    fill: true,

                    borderWidth: 3,
                    pointRadius: 3,
                    pointHoverRadius: 6
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            animation: {
                duration: 700,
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
                            : "#716D85"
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
                }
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

                        callback: value =>
                            "₹" + value.toLocaleString("en-IN")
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
                        },

                        autoSkip: false,

                        maxRotation: 0,

                        callback: function(value, index) {
                            const lastIndex = this.chart.data.labels.length - 1;

                            if (index % 3 === 0 || index === lastIndex) {
                                return this.getLabelForValue(value);
                            }

                            return "";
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


// ==========================================
// EXPENSE CATEGORIES CHART
// ==========================================

if (categoryChartCanvas && window.Chart) {

    categoryChart = new Chart(categoryChartCanvas, {
        type: "doughnut",

        data: {
            labels: [],

            datasets: [{
                data: [],
                backgroundColor: [],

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
            }
        }
    });
}


// ==========================================
// 5. FORMAT CURRENCY
// ==========================================

const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
};


// ==========================================
// 6. PREVENT HTML INJECTION
// ==========================================

const escapeHTML = (value) => {

    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
};


// ==========================================
// 7. UPDATE DASHBOARD CHARTS
// ==========================================

// Convert a date to YYYY-MM-DD using UTC.
const getLocalDateKey = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};


// Update both charts using actual backend data.
const updateDashboardCharts = (stats, period) => {

    const activity = Array.isArray(stats.financialActivity)
        ? stats.financialActivity
        : [];

    const activityByDate = new Map(
        activity.map(item => [item.date, item])
    );

    const labels = [];
    const incomeValues = [];
    const expenseValues = [];

   const startDate = new Date();

    startDate.setUTCHours(0, 0, 0, 0);

    startDate.setUTCDate(
        startDate.getUTCDate() - (period - 1)
    );

    // Generate every date in the selected period.
    for (let i = 0; i < period; i++) {

        const date = new Date(startDate);

       date.setDate(startDate.getDate() + i);

        const dateKey = getLocalDateKey(date);

        const dayData = activityByDate.get(dateKey);

        labels.push(
            date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                timeZone: "UTC"
            })
        );

        incomeValues.push(
            dayData ? Number(dayData.income) || 0 : 0
        );

        expenseValues.push(
            dayData ? Number(dayData.expense) || 0 : 0
        );
    }


    // Update Financial Activity chart.
    if (expenseChart) {

        expenseChart.data.labels = labels;

        expenseChart.data.datasets[0].data = incomeValues;

        expenseChart.data.datasets[1].data = expenseValues;

        expenseChart.update();
    }


    // Update Expense Categories chart.
    const categories = Array.isArray(stats.expenseCategories)
        ? stats.expenseCategories
        : [];

    if (categoryChart) {

        categoryChart.data.labels = categories.map(
            item => item.category
        );

        categoryChart.data.datasets[0].data = categories.map(
            item => Number(item.amount) || 0
        );

        categoryChart.data.datasets[0].backgroundColor =
            categories.map(
                (_, index) =>
                    categoryColors[index % categoryColors.length]
            );

        categoryChart.update();
    }


    // Update category legend.
    if (categoryLegend) {

        if (categories.length === 0) {

            categoryLegend.innerHTML = `
                <p class="category-empty-state"
                   style="text-align:center; padding:16px;">
                    No expense data for this period.
                </p>
            `;

        } else {

            categoryLegend.innerHTML = categories.map(
                (category, index) => `

                    <div class="legend-item">

                        <span
                            class="legend-color"
                            style="background:${categoryColors[index % categoryColors.length]}"
                        ></span>

                        <span>
                            ${escapeHTML(category.category)}
                        </span>

                        <strong>
                            ${formatCurrency(category.amount)}
                        </strong>

                    </div>

                `
            ).join("");
        }
    }
};


// ==========================================
// 8. INITIALIZE LUCIDE ICONS
// ==========================================

if (window.lucide) {
    lucide.createIcons();
}


// ==========================================
// 9. FETCH DASHBOARD STATISTICS
// ==========================================

const fetchDashboardStats = async () => {

    try {

        const selectedPeriod = Number(chartPeriod?.value) || 30;

        const response = await authFetch(
            `https://spendsmart-mrj1.onrender.com/api/dashboard/stats?period=${selectedPeriod}`
        );

        if (!response.ok) {
            throw new Error("Failed to fetch dashboard statistics");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error("Dashboard API returned an error");
        }

        const stats = result.data;


        // Update all-time dashboard summary cards.
        const totalBalance = document.getElementById("totalBalance");

        const totalIncome = document.getElementById("totalIncome");

        const totalExpense = document.getElementById("totalExpense");

        const totalSavings = document.getElementById("totalSavings");


        if (totalBalance) {
            totalBalance.textContent =
                formatCurrency(stats.totalBalance);
        }

        if (totalIncome) {
            totalIncome.textContent =
                formatCurrency(stats.totalIncome);
        }

        if (totalExpense) {
            totalExpense.textContent =
                formatCurrency(stats.totalExpense);
        }

        if (totalSavings) {
            totalSavings.textContent =
                formatCurrency(stats.totalSavings);
        }


        // Update charts using selected period.
        updateDashboardCharts(stats, selectedPeriod);

    } catch (error) {

        console.error("Dashboard Error:", error.message);
    }
};


// Refresh charts when period changes.
if (chartPeriod) {

    chartPeriod.addEventListener("change", () => {
        fetchDashboardStats();
    });
}


// Load dashboard data.
fetchDashboardStats();


// ==========================================
// 10. FETCH RECENT TRANSACTIONS
// ==========================================

const fetchRecentTransactions = async () => {

    try {

        const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");

        if (!response.ok) {
            throw new Error("Failed to fetch transactions");
        }

        const result = await response.json();

        const transactionList =
            document.getElementById("transactionList");

        if (!transactionList) return;


        const filterValue =
            document.getElementById("transactionFilter").value;

        const searchValue = document
            .getElementById("transactionSearch")
            .value
            .toLowerCase()
            .trim();


        const filteredTransactions = result.data.filter(
            transaction => {

                const matchesType =
                    filterValue === "all" ||
                    transaction.type === filterValue;

                const matchesSearch =
                    transaction.title.toLowerCase().includes(searchValue) ||
                    transaction.category.toLowerCase().includes(searchValue);

                return matchesType && matchesSearch;
            }
        );


        if (filteredTransactions.length === 0) {

            transactionList.innerHTML = `
                <tr>
                    <td colspan="7"
                        style="text-align:center; padding:25px;">
                        No transactions found.
                    </td>
                </tr>
            `;

            return;
        }


        transactionList.innerHTML = filteredTransactions
            .slice(0, 5)
            .map(transaction => `

                <tr>

                    <td>
                        ${escapeHTML(transaction.title)}
                    </td>

                    <td>
                        ${escapeHTML(transaction.category)}
                    </td>

                    <td>
                        ${new Date(transaction.date).toLocaleDateString("en-IN")}
                    </td>

                    <td class="${transaction.type === "income" ? "income-amount" : "expense-amount"}">

                        ${transaction.type === "income" ? "+" : "-"}

                        ${formatCurrency(transaction.amount)}

                    </td>

                    <td>
                        ${transaction.type === "income" ? "Income" : "Expense"}
                    </td>

                    <td>
                        ${escapeHTML(transaction.description || "No remark")}
                    </td>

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


// Load recent transactions.
fetchRecentTransactions();


// ==========================================
// 11. TRANSACTION MODAL
// ==========================================

const transactionModal =
    document.getElementById("transactionModal");

const addTransactionBtn =
    document.getElementById("addTransactionBtn");

const closeModalBtn =
    document.getElementById("closeModalBtn");

const cancelModalBtn =
    document.getElementById("cancelModalBtn");


// Open modal.
if (addTransactionBtn && transactionModal) {

    addTransactionBtn.addEventListener("click", () => {
        transactionModal.classList.add("active");
    });
}


// Close modal.
const closeTransactionModal = () => {

    if (transactionModal) {
        transactionModal.classList.remove("active");
    }
};

closeModalBtn?.addEventListener("click", closeTransactionModal);

cancelModalBtn?.addEventListener("click", closeTransactionModal);


// Close modal when clicking outside.
transactionModal?.addEventListener("click", (event) => {

    if (event.target === transactionModal) {
        closeTransactionModal();
    }
});


// Close modal with Escape key.
document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeTransactionModal();
    }
});


// Set today's date in transaction form.
const transactionDateInput =
    document.getElementById("transactionDate");

if (transactionDateInput) {

    transactionDateInput.value =
        new Date().toISOString().split("T")[0];
}


// ==========================================
// 12. SAVE TRANSACTION
// ==========================================

const transactionForm =
    document.getElementById("transactionForm");

let editingTransactionId = null;


transactionForm?.addEventListener("submit", async (event) => {

    event.preventDefault();


    const transactionData = {

        title: document
            .getElementById("transactionTitle")
            .value.trim(),

        amount: Number(
            document.getElementById("transactionAmount").value
        ),

        type: document
            .getElementById("transactionType")
            .value,

        category: document
            .getElementById("transactionCategory")
            .value.trim(),

        date: document
            .getElementById("transactionDate")
            .value,

        description: document
            .getElementById("transactionDescription")
            .value.trim()
    };


    try {

        const url = editingTransactionId
            ? `https://spendsmart-mrj1.onrender.com/api/transactions/${editingTransactionId}`
            : "https://spendsmart-mrj1.onrender.com/api/transactions";

        const method = editingTransactionId
            ? "PUT"
            : "POST";


        const response = await authFetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(transactionData)
        });


        const result = await response.json();

        if (!response.ok || !result.success) {

            throw new Error(
                result.message || "Failed to save transaction"
            );
        }


        alert(
            editingTransactionId
                ? "Transaction updated successfully!"
                : "Transaction added successfully!"
        );


        editingTransactionId = null;

        transactionForm.reset();


        document.querySelector(".modal-header h2").textContent =
            "Add Transaction";


        document.querySelector(
            "#transactionForm button[type='submit']"
        ).textContent = "Save Transaction";


        if (transactionDateInput) {

            transactionDateInput.value =
                new Date().toISOString().split("T")[0];
        }


        closeTransactionModal();


        // Refresh dashboard and transactions.
        fetchDashboardStats();

        fetchRecentTransactions();


    } catch (error) {

        console.error("Save Transaction Error:", error.message);

        alert(error.message);
    }
});


// ==========================================
// 13. TRANSACTION FILTER
// ==========================================

const transactionFilter =
    document.getElementById("transactionFilter");

transactionFilter?.addEventListener("change", () => {

    fetchRecentTransactions();
});


// ==========================================
// 14. TRANSACTION SEARCH
// ==========================================

const transactionSearch =
    document.getElementById("transactionSearch");

transactionSearch?.addEventListener("input", () => {

    fetchRecentTransactions();
});


// ==========================================
// 15. EDIT TRANSACTION
// ==========================================

document.getElementById("transactionList")
    ?.addEventListener("click", async (event) => {

        const editButton =
            event.target.closest(".transaction-edit-btn");

        if (!editButton) return;


        editingTransactionId = editButton.dataset.id;


        try {

            const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");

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


            // Fill the existing form.
            document.getElementById("transactionTitle").value =
                transaction.title;

            document.getElementById("transactionAmount").value =
                transaction.amount;

            document.getElementById("transactionType").value =
                transaction.type;

            document.getElementById("transactionCategory").value =
                transaction.category;

            document.getElementById("transactionDate").value =
                new Date(transaction.date).toISOString().split("T")[0];

            document.getElementById("transactionDescription").value =
                transaction.description || "";


            // Change modal heading and button text.
            document.querySelector(".modal-header h2").textContent =
                "Edit Transaction";


            document.querySelector(
                "#transactionForm button[type='submit']"
            ).textContent = "Update Transaction";


            transactionModal.classList.add("active");


        } catch (error) {

            console.error("Edit Transaction Error:", error.message);

            alert(error.message);
        }
    });


// ==========================================
// 16. DELETE TRANSACTION
// ==========================================

document.getElementById("transactionList")
    ?.addEventListener("click", async (event) => {

        const deleteButton =
            event.target.closest(".transaction-delete-btn");

        if (!deleteButton) return;


        const transactionId = deleteButton.dataset.id;


        // Ask for confirmation.
        const confirmDelete = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) return;


        try {

            const response = await authFetch(
                `https://spendsmart-mrj1.onrender.com/api/transactions/${transactionId}`,
                {
                    method: "DELETE"
                }
            );


            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Failed to delete transaction"
                );
            }


            alert("Transaction deleted successfully!");


            // Refresh dashboard and transactions.
            fetchDashboardStats();

            fetchRecentTransactions();


        } catch (error) {

            console.error("Delete Transaction Error:", error.message);

            alert(error.message);
        }
    });
