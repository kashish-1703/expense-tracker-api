const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const filePath = path.join(__dirname, "..", "expenses.json");

function readExpenses() {
    try {
        const data = fs.readFileSync(filePath, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

function writeExpenses(expenses) {
    fs.writeFileSync(filePath, JSON.stringify(expenses, null, 2));
}

function generateId() {
    return Date.now().toString();
}

router.post("/", async (req, res) => {
    
    const { title, amount, category, date } = req.body;

    if (!title || amount === undefined || !category || !date) {
        return res.status(400).json({
            error: "title, amount, category, and date are required"
        });
    }

    const expenses = readExpenses();

    const newExpense = {
        id: generateId(),
        title,
        amount: Number(amount),
        category,
        date
    };

    expenses.push(newExpense);
    writeExpenses(expenses);

    res.status(201).json(newExpense);    
});

router.get("/", async (req, res) => {
    
    let expenses = readExpenses();

    const { category, month } = req.query;

    if (category) {
        expenses = expenses.filter(expense =>
            expense.category.toLowerCase() === category.toLowerCase()
        );
    }

    if (month) {
        expenses = expenses.filter(expense => {
            const expenseMonth = new Date(expense.date).getMonth() + 1;
            return expenseMonth == month;
        });
    }

    res.json(expenses);
});

router.get("/summary", async (req, res) => {

    const expenses = readExpenses();

    const totalSpent = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    const totalTransactions = expenses.length;

    res.json({
        totalSpent,
        totalTransactions
    });
});

router.get("/:id", async (req, res) => {

    const expenses = readExpenses();
    const expense = expenses.find((item) => item.id === req.params.id);

    if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
    }

    res.json(expense);
});

router.put("/:id", async (req, res) => {
   
    const { title, amount, category, date } = req.body;
    const expenses = readExpenses();

    const index = expenses.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
        return res.status(404).json({ error: "Expense not found" });
    }

    expenses[index] = {
        ...expenses[index],
        title: title ?? expenses[index].title,
        amount: amount !== undefined ? Number(amount) : expenses[index].amount,
        category: category ?? expenses[index].category,
        date: date ?? expenses[index].date
    };

    writeExpenses(expenses);
    res.json(expenses[index]);
});

router.delete("/:id", async (req, res) => {
    
    const expenses = readExpenses();
    const filteredExpenses = expenses.filter((item) => item.id !== req.params.id);

    if (filteredExpenses.length === expenses.length) {
        return res.status(404).json({ error: "Expense not found" });
    }

    writeExpenses(filteredExpenses);

    res.json({ message: "Expense deleted successfully" });
});

router.get("/summary", (req, res) => {
    const expenses = readExpenses();

    let total = 0;
    let categories = {};

    expenses.forEach(expense => {
        total += expense.amount;

        if (!categories[expense.category]) {
            categories[expense.category] = 0;
        }

        categories[expense.category] += expense.amount;
    });

    res.json({
        totalExpenses: total,
        categoryBreakdown: categories
    });
});

module.exports = router;