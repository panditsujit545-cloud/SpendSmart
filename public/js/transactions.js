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
// ==========================================
// SpendSmart - Transactions Page
// ==========================================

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


// 4. DOM Elements

const transactionList = document.getElementById("transactionList");
const transactionSearch = document.getElementById("transactionSearch");
const transactionFilter = document.getElementById("transactionFilter");
const transactionSort = document.getElementById("transactionSort");

let allTransactions = [];

// 5. Transaction Modal

const transactionModal = document.getElementById("transactionModal");
const addTransactionBtn = document.getElementById("addTransactionBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");

const transactionForm = document.getElementById("transactionForm");
const transactionDate = document.getElementById("transactionDate");

// Edit Transaction State

let editingTransactionId = null;

const modalTitle = document.querySelector(".modal-header h2");

const submitButton = transactionForm.querySelector(
    "button[type='submit']"
);

// Set today's date as the default date
transactionDate.value = new Date().toISOString().split("T")[0];

// Open Modal
addTransactionBtn.addEventListener("click", () => {

    editingTransactionId = null;

    transactionForm.reset();

    modalTitle.textContent = "Add Transaction";
    submitButton.textContent = "Save Transaction";

    transactionDate.value = new Date().toISOString().split("T")[0];

    transactionModal.classList.add("active");
});


// Close Modal
const closeTransactionModal = () => {
    transactionModal.classList.remove("active");
};

closeModalBtn.addEventListener("click", closeTransactionModal);
cancelModalBtn.addEventListener("click", closeTransactionModal);

// Close when clicking outside the modal
transactionModal.addEventListener("click", (event) => {
    if (event.target === transactionModal) {
        closeTransactionModal();
    }
});



// Save or Update Transaction

transactionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const transactionData = {
        title: document.getElementById("transactionTitle").value.trim(),
        amount: Number(document.getElementById("transactionAmount").value),
        type: document.getElementById("transactionType").value,
        category: document.getElementById("transactionCategory").value.trim(),
        date: transactionDate.value,
        description: document.getElementById("transactionDescription").value.trim()
    };

    const isEditing = editingTransactionId !== null;

    const url = isEditing
        ? `https://spendsmart-mrj1.onrender.com/api/transactions/${editingTransactionId}`
        : "https://spendsmart-mrj1.onrender.com/api/transactions";

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await authFetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transactionData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Transaction operation failed");
        }

        alert(
            isEditing
                ? "Transaction updated successfully!"
                : "Transaction added successfully!"
        );

        transactionForm.reset();
        editingTransactionId = null;

        closeTransactionModal();

        await fetchTransactions();

    } catch (error) {
        console.error("Transaction Error:", error.message);
        alert(error.message);
    }
});





// 5. Format Currency

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
};


// 6. Fetch Transactions

const fetchTransactions = async () => {
    try {
        const response = await authFetch("https://spendsmart-mrj1.onrender.com/api/transactions");

        if (!response.ok) {
            throw new Error("Failed to fetch transactions");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error("Unable to load transactions");
        }

        allTransactions = result.data;

        updateTransactionSummary();
        displayTransactions();

    } catch (error) {
        console.error("Transaction Error:", error.message);

        transactionList.textContent = "Unable to load transactions.";
    }
};


// 7. Update Summary Cards

const updateTransactionSummary = () => {

    const totalTransactions = allTransactions.length;

    const totalIncome = allTransactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpenses = allTransactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    document.getElementById("totalTransactions").textContent =
        totalTransactions;

    document.getElementById("transactionIncome").textContent =
        formatCurrency(totalIncome);

    document.getElementById("transactionExpenses").textContent =
        formatCurrency(totalExpenses);
};


// 8. Display Transactions

const displayTransactions = () => {

    const searchValue = transactionSearch.value.toLowerCase().trim();
    const filterValue = transactionFilter.value;
    const sortValue = transactionSort.value;

    let filteredTransactions = allTransactions.filter(transaction => {

        const title = (transaction.title || "").toLowerCase();
        const category = (transaction.category || "").toLowerCase();
        const description = (transaction.description || "").toLowerCase();

        const matchesSearch =
            title.includes(searchValue) ||
            category.includes(searchValue) ||
            description.includes(searchValue);

        const matchesType =
            filterValue === "all" ||
            transaction.type === filterValue;

        return matchesSearch && matchesType;
    });


    // Sorting

    filteredTransactions.sort((a, b) => {

        if (sortValue === "newest") {
            return new Date(b.date) - new Date(a.date);
        }

        if (sortValue === "oldest") {
            return new Date(a.date) - new Date(b.date);
        }

        if (sortValue === "highest") {
            return b.amount - a.amount;
        }

        if (sortValue === "lowest") {
            return a.amount - b.amount;
        }

        return 0;
    });


    // Empty State

    transactionList.replaceChildren();

    if (filteredTransactions.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.className = "empty-state";
        cell.textContent = "No transactions found.";

        row.appendChild(cell);
        transactionList.appendChild(row);

        return;
    }


    // Create Transaction Rows

    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");

        const values = [
            transaction.title,
            transaction.category,
            new Date(transaction.date).toLocaleDateString("en-IN"),
            `${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}`,
            transaction.type === "income" ? "Income" : "Expense",
            transaction.description || "No remark"
        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 3) {
                cell.classList.add(
                    transaction.type === "income" ? "income" : "expense"
                );
            }

            row.appendChild(cell);
        });


        // Action Buttons

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "transaction-edit-btn";
        editButton.dataset.id = transaction._id;
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {

            editingTransactionId = transaction._id;

            // Fill the form with existing transaction details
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

            // Update modal heading and button
            modalTitle.textContent = "Edit Transaction";
            submitButton.textContent = "Update Transaction";

            // Open modal
            transactionModal.classList.add("active");
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "transaction-delete-btn";
        deleteButton.dataset.id = transaction._id;
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", async () => {

    const confirmDelete = confirm(
        `Are you sure you want to delete "${transaction.title}"?`
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await authFetch(
            `https://spendsmart-mrj1.onrender.com/api/transactions/${transaction._id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to delete transaction");
        }

        alert("Transaction deleted successfully!");

        await fetchTransactions();

    } catch (error) {
        console.error("Delete Transaction Error:", error.message);
        alert(error.message);
    }

});

        actionCell.append(editButton, deleteButton);

        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });
};


// 9. Search, Filter and Sort Events

transactionSearch.addEventListener("input", displayTransactions);

transactionFilter.addEventListener("change", displayTransactions);

transactionSort.addEventListener("change", displayTransactions);


// 10. Initialize Transactions Page

fetchTransactions();


// Initialize Lucide Icons

if (window.lucide) {
    lucide.createIcons();
}
