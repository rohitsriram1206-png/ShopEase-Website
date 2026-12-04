
const express = require("express");
const cors = require("cors");

// Import routes
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Register API routes
app.use("/api", authRoutes);
app.use("/api", orderRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("ShopEase Backend is Running!");
});

// Start server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
