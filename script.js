
// Get HTML Elements
const transactionForm = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");

const emptyMessage = document.getElementById("emptyMessage");
const errorMessage = document.getElementById("errorMessage");
const filterType = document.getElementById("filterType");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
dateInput.value = new Date().toISOString().split("T")[0];

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// Save transactions in localStorage
const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};

// Calculate totals
const updateSummary = () => {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    totalIncomeElement.textContent =
        formatCurrency(totalIncome);

    totalExpenseElement.textContent =
        formatCurrency(totalExpense);

    balanceElement.textContent =
        formatCurrency(balance);
};

// Display transactions
const displayTransactions = () => {

    transactionList.innerHTML = "";

    const selectedFilter = filterType.value;

    const filteredTransactions = transactions
        .filter(item =>
            selectedFilter === "all" ||
            item.type === selectedFilter
        )
        .sort((a, b) => b.date.localeCompare(a.date));

    // Empty state
    emptyMessage.classList.toggle(
        "hidden",
        filteredTransactions.length !== 0
    );

    filteredTransactions.forEach(item => {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = item.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        const typeCell = document.createElement("td");

        const typeBadge = document.createElement("span");
        typeBadge.textContent =
            item.type === "income" ? "Income" : "Expense";

        typeBadge.className =
            item.type === "income"
                ? "type-label income-label"
                : "type-label expense-label";

        typeCell.appendChild(typeBadge);

        const amountCell = document.createElement("td");

        amountCell.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatCurrency(item.amount);

        amountCell.className =
            item.type === "income"
                ? "income-text"
                : "expense-text";

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${item.description}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        actionCell.appendChild(deleteButton);

        row.append(
            descriptionCell,
            categoryCell,
            dateCell,
            typeCell,
            amountCell,
            actionCell
        );

        transactionList.appendChild(row);
    });

    updateSummary();
};

// Add transaction
transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form validation
    if (
        !description ||
        !amountInput.value.trim() ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !type ||
        !category ||
        !date
    ) {
        errorMessage.textContent =
            "Please fill in all fields and enter a valid positive amount.";

        return;
    }

    if (description.length > 100) {
        errorMessage.textContent =
            "Description must be 100 characters or less.";
        return;
    }

    if (date > new Date().toISOString().split("T")[0]) {
        errorMessage.textContent =
            "Future dates are not allowed.";
        return;
    }

    errorMessage.textContent = "";

    // Create transaction object
    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    // Add transaction
    transactions.push(transaction);

    saveTransactions();

    // Reset form
    transactionForm.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

    // Refresh display
    displayTransactions();
});

// Delete transaction
const deleteTransaction = (id) => {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();
    displayTransactions();
};

// Filter transactions
filterType.addEventListener("change", displayTransactions);

// Dark mode toggle
const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );
});

// Export transactions as CSV
const exportBtn = document.getElementById("exportBtn");

exportBtn.addEventListener("click", () => {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const escapeCSV = (value) =>
        `"${String(value).replace(/"/g, '""')}"`;

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Initial display
displayTransactions();

console.log("MoneyTrack Application Started Successfully!");
