const API = "/api/expenses";

const form = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const total = document.getElementById("total");


// Retrieve and display expenses

async function loadExpenses() {

    const response = await fetch(API);

    if (!response.ok) {
        throw new Error("Could not load expenses");
    }

    const expenses = await response.json();

    expenseList.innerHTML = "";

    let totalAmount = 0;

    expenses.forEach(expense => {

        totalAmount += expense.amount;

        const div = document.createElement("div");
        div.className = "expense";

        const details = document.createElement("span");

        details.textContent =
            `${expense.name} (${expense.category})`;

        const amount = document.createElement("strong");

        amount.textContent =
            `₹${expense.amount.toFixed(2)}`;

        const button = document.createElement("button");

        button.textContent = "Delete";
        button.className = "delete-btn";

        button.addEventListener("click", () => {
            deleteExpense(expense.id).catch(showError);
        });

        div.append(details, amount, button);

        expenseList.appendChild(div);

    });

    total.textContent = `₹${totalAmount.toFixed(2)}`;
}


// Add an expense

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const expense = {
        name: document.getElementById("name").value,
        amount: Number(document.getElementById("amount").value),
        category: document.getElementById("category").value
    };

    try {

        const response = await fetch(API, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(expense)
        });

        if (!response.ok) {
            throw new Error("Could not add expense");
        }

        form.reset();

        await loadExpenses();

    } catch (error) {
        showError(error);
    }

});


// Delete an expense

async function deleteExpense(id) {

    const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        throw new Error("Could not delete expense");
    }

    await loadExpenses();
}


function showError(error) {
    alert(error.message);
}


// Load existing expenses when the page opens

loadExpenses().catch(showError);