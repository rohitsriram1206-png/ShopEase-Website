const express = require("express");

const router = express.Router();

const users = [];


// REGISTER
router.post("/register", (req, res) => {

    const { name, email, password } = req.body;

    const existingUser = users.find(
        user => user.email === email
    );

    if (existingUser) {
        return res.status(400).json({
            message: "Email already registered!"
        });
    }

    users.push({
        name: name,
        email: email,
        password: password
    });

    console.log("New user registered:", email);

    res.json({
        message: "Registration successful!"
    });
});


// LOGIN
router.post("/login", (req, res) => {

    const { email, password } = req.body;

    const user = users.find(
        user =>
            user.email === email &&
            user.password === password
    );

    if (!user) {
        return res.status(401).json({
            message: "Invalid email or password!"
        });
    }

    res.json({
        message: "Login successful!",
        user: {
            name: user.name,
            email: user.email
        }
    });
});


module.exports = router;
