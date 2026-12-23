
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

// ================= BUDGET PAGE INITIALIZATION =================

// Get current date
const today = new Date();
// Store the ID of the budget being edited
let editingBudgetId = null;

const currentMonth = today.getMonth() + 1;
const currentYear = today.getFullYear();

// Display current date
const currentDateElement = document.getElementById("currentDate");

if (currentDateElement) {
    currentDateElement.textContent = today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Select current month automatically
const budgetMonth = document.getElementById("budgetMonth");

budgetMonth.value = currentMonth;

// Get year filter
const budgetYearFilter = document.getElementById("budgetYearFilter");

// Select current year automatically
budgetYearFilter.value = currentYear;

// Initialize Lucide icons
lucide.createIcons();


// ================= BUDGET MODAL FUNCTIONALITY =================

const budgetModal = document.getElementById("budgetModal");

const addBudgetBtn = document.getElementById("addBudgetBtn");
const closeBudgetModalBtn = document.getElementById("closeBudgetModalBtn");
const cancelBudgetModalBtn = document.getElementById("cancelBudgetModalBtn");

const budgetForm = document.getElementById("budgetForm");
const budgetYear = document.getElementById("budgetYear");

// Set current year automatically
budgetYear.value = currentYear;

// Open modal
addBudgetBtn.addEventListener("click", () => {
    budgetModal.classList.add("active");
});

// Close modal function
const closeBudgetModal = () => {
    budgetModal.classList.remove("active");
};

// Close using X button
closeBudgetModalBtn.addEventListener("click", closeBudgetModal);

// Close using Cancel button
cancelBudgetModalBtn.addEventListener("click", closeBudgetModal);

// Close when clicking outside modal
budgetModal.addEventListener("click", (event) => {
    if (event.target === budgetModal) {
        closeBudgetModal();
    }
});

// Close using Escape key
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeBudgetModal();
    }
});

// Initialize icons
lucide.createIcons();



// ================= CREATE NEW BUDGET =================

budgetForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const budgetData = {
        category: document.getElementById("budgetCategory").value,
        limit: Number(document.getElementById("budgetLimit").value),
        month: Number(budgetMonth.value),
        year: Number(budgetYear.value)
    };

    
try {
    // Check whether we are editing or creating
    const isEditing = editingBudgetId !== null;

    const url = isEditing
        ? `https://spendsmart-mrj1.onrender.com/api/budgets/${editingBudgetId}`
        : "https://spendsmart-mrj1.onrender.com/api/budgets";

    const response = await authFetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(budgetData)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save budget");
    }

    alert(isEditing
        ? "Budget updated successfully!"
        : "Budget created successfully!"
    );

    // Reset form
    budgetForm.reset();
    budgetYear.value = currentYear;

    // Reset editing state
    editingBudgetId = null;

    // Restore modal heading and button
    document.getElementById("budgetModalTitle").textContent = "Create Budget";
    document.getElementById("saveBudgetBtn").textContent = "Save Budget";

    closeBudgetModal();

    // Refresh budget list
    fetchBudgets();

} catch (error) {
    console.error("Budget Error:", error.message);
    alert(error.message);
}

});


// ================= FETCH AND DISPLAY BUDGETS =================

const fetchBudgets = async () => {
    try {
        const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/budgets");

        if (!response.ok) {
            throw new Error("Failed to fetch budgets");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Unable to load budgets");
        }

        const budgetList = document.getElementById("budgetList");

        const selectedMonth = Number(budgetMonth.value);
        const selectedYear = Number(budgetYearFilter.value);

        // Show budgets for selected month and current year
        const filteredBudgets = result.data.filter((budget) => {
            return budget.month === selectedMonth &&
                   budget.year === selectedYear;
        });
                // Calculate total budget
        const totalBudgetAmount = filteredBudgets.reduce((total, budget) => {
            return total + budget.limit;
        }, 0);

        // Display total budget
        document.getElementById("totalBudget").textContent =
            formatCurrency(totalBudgetAmount);

            // Fetch transactions
            const transactionResponse = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");
            const transactionResult = await transactionResponse.json();

            if (!transactionResponse.ok || !transactionResult.success) {
                throw new Error("Failed to fetch transactions");
            }

            // Calculate total spending for budget categories
            const totalSpentAmount = transactionResult.data
                .filter((transaction) => {
                    const transactionDate = new Date(transaction.date);

                    return transaction.type === "expense" &&
                        transactionDate.getMonth() + 1 === selectedMonth &&
                        transactionDate.getFullYear() === selectedYear &&
                        filteredBudgets.some((budget) =>
                            budget.category.toLowerCase() ===
                            transaction.category.toLowerCase()
                        );
                })
                .reduce((total, transaction) => {
                    return total + transaction.amount;
                }, 0);

            // Display total spent
            document.getElementById("totalSpent").textContent =
                formatCurrency(totalSpentAmount);

            // Calculate remaining budget
            const remainingBudgetAmount = totalBudgetAmount - totalSpentAmount;

            // Display remaining budget
            document.getElementById("remainingBudget").textContent =
                formatCurrency(remainingBudgetAmount);



        
// Handle empty budget list
if (filteredBudgets.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-state";

    const heading = document.createElement("h3");
    heading.textContent = "No budgets found";

    const description = document.createElement("p");
    description.textContent = "Create a budget to start tracking your spending.";

    emptyMessage.append(heading, description);
    budgetList.replaceChildren(emptyMessage);

    return;
}

// Get reusable HTML template
const template = document.getElementById("budgetCardTemplate");

// Clear previous budget cards
budgetList.replaceChildren();

// Generate each budget card
filteredBudgets.forEach((budget) => {

    // Calculate category spending
    const categorySpent = transactionResult.data
        .filter((transaction) => {
            const transactionDate = new Date(transaction.date);

            return transaction.type === "expense" &&
                transaction.category.toLowerCase() === budget.category.toLowerCase() &&
                transactionDate.getMonth() + 1 === selectedMonth &&
                transactionDate.getFullYear() === selectedYear;
        })
        .reduce((total, transaction) => total + transaction.amount, 0);

    const remaining = budget.limit - categorySpent;

    const percentage = budget.limit > 0
        ? (categorySpent / budget.limit) * 100
        : 0;

      let alertMessage = "";

        if (percentage >= 100) {
            alertMessage = "Budget exceeded!";
        } else if (percentage >= 80) {
            alertMessage = "Warning: You are close to your budget limit.";
        }

    const progressWidth = Math.min(percentage, 100);

    // Determine progress color
    let progressColor = "#16a34a";

    if (percentage >= 100) {
        progressColor = "#dc2626";
    } else if (percentage >= 70) {
        progressColor = "#f59e0b";
    }

    // Clone the HTML template
    const budgetCard = template.content.cloneNode(true);

    // Insert budget information
    budgetCard.querySelector("[data-category]").textContent = budget.category;
    budgetCard.querySelector("[data-percentage]").textContent =
        `${Math.round(percentage)}% used`;

    budgetCard.querySelector("[data-spent]").textContent =
        `${formatCurrency(categorySpent)} spent`;

    budgetCard.querySelector("[data-limit]").textContent =
        formatCurrency(budget.limit);

    budgetCard.querySelector("[data-remaining]").textContent =
        `${formatCurrency(remaining)} remaining`;
    const alertElement = budgetCard.querySelector("[data-alert]");

    alertElement.textContent = alertMessage;

    if (percentage >= 100) {
        alertElement.classList.add("exceeded");
    } else if (percentage >= 80) {
        alertElement.classList.add("warning");
    }

    // Update progress bar
    const progressBar = budgetCard.querySelector("[data-progress]");

    progressBar.style.width = `${progressWidth}%`;
    progressBar.style.backgroundColor = progressColor;

    // Assign MongoDB ID to buttons
    budgetCard.querySelector(".edit-budget-btn").dataset.id = budget._id;
    budgetCard.querySelector(".delete-budget-btn").dataset.id = budget._id;

    // Add card to page
    budgetList.appendChild(budgetCard);
});
    } catch (error) {
        console.error("Budget Error:", error.message);
    }
};

// Display budgets when page loads
fetchBudgets();

// Currency formatter
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
};

// Prevent HTML injection
const escapeHTML = (value) => {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
};


// ================= EDIT BUDGET =================

document.getElementById("budgetList").addEventListener("click", async (event) => {

    const editButton = event.target.closest(".edit-budget-btn");

    if (!editButton) return;

    const budgetId = editButton.dataset.id;

    try {
        // Fetch all budgets
        const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/budgets");
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Failed to fetch budget details");
        }

        // Find the selected budget
        const budget = result.data.find((item) => item._id === budgetId);

        if (!budget) {
            throw new Error("Budget not found");
        }

        // Remember which budget is being edited
        editingBudgetId = budgetId;

        // Fill the form with existing values
        document.getElementById("budgetCategory").value = budget.category;
        document.getElementById("budgetLimit").value = budget.limit;
        document.getElementById("budgetYear").value = budget.year;

        // Update modal heading and button
        document.getElementById("budgetModalTitle").textContent = "Edit Budget";
        document.getElementById("saveBudgetBtn").textContent = "Update Budget";

        // Open modal
        budgetModal.classList.add("active");

    } catch (error) {
        console.error("Edit Budget Error:", error.message);
        alert(error.message);
    }
});


// ================= DELETE BUDGET =================

document.getElementById("budgetList").addEventListener("click", async (event) => {

    const deleteButton = event.target.closest(".delete-budget-btn");

    if (!deleteButton) return;

    const budgetId = deleteButton.dataset.id;

    // Ask for confirmation
    const confirmDelete = confirm(
        "Are you sure you want to delete this budget?"
    );

    if (!confirmDelete) return;

    try {
        const response = await authFetch(`https://spendsmart-mrj1.onrender.com/api/budgets/${budgetId}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to delete budget");
        }

        alert("Budget deleted successfully!");

        // Refresh budget list and summary cards
        fetchBudgets();

    } catch (error) {
        console.error("Delete Budget Error:", error.message);
        alert(error.message);
    }
});


// ================= MONTH FILTER =================

budgetMonth.addEventListener("change", () => {
    fetchBudgets();
});
// Reload budgets when year changes
budgetYearFilter.addEventListener("change", () => {
    fetchBudgets();
});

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