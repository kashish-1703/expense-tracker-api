const express = require("express");

const expenseRoutes = require("./routes/expenses");

const app = express();
const PORT = 5000;

app.use(express.json());

app.use("/api/expenses", expenseRoutes)

app.get("/", (req, res) => {
    res.json({message: "Expense Tracker API is running"});
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});