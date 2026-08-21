const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 3000;

app.use(express.json());

// Database connection
const db = new sqlite3.Database("./students.db", (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Connected to SQLite database.");
    }
});

// Create students table
db.run(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        age INTEGER CHECK(age >= 0)
    )
`, (err) => {
    if (err) {
        console.error("Table creation failed:", err.message);
    } else {
        console.log("Students table ready.");
    }
});


// ====================
// POST - Create Student
// ====================
app.post("/students", (req, res) => {
    const { name, email, age } = req.body;

    if (!name || !email || age === undefined) {
        return res.status(400).json({
            error: "Name, email and age are required"
        });
    }

    const sql = `
        INSERT INTO students (name, email, age)
        VALUES (?, ?, ?)
    `;

    db.run(sql, [name, email, age], function (err) {
        if (err) {
            if (err.message.includes("UNIQUE")) {
                return res.status(400).json({
                    error: "Email already exists"
                });
            }

            return res.status(500).json({
                error: err.message
            });
        }

        res.status(201).json({
            message: "Student added successfully",
            student: {
                id: this.lastID,
                name: name,
                email: email,
                age: age
            }
        });
    });
});


// ====================
// GET - Read Students
// ====================
app.get("/students", (req, res) => {
    const sql = "SELECT * FROM students";

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json({
            students: rows
        });
    });
});


// ====================
// PUT - Update Student
// ====================
app.put("/students/:id", (req, res) => {
    const id = req.params.id;
    const { name, email, age } = req.body;

    if (!name || !email || age === undefined) {
        return res.status(400).json({
            error: "Name, email and age are required"
        });
    }

    const sql = `
        UPDATE students
        SET name = ?, email = ?, age = ?
        WHERE id = ?
    `;

    db.run(sql, [name, email, age, id], function (err) {
        if (err) {
            if (err.message.includes("UNIQUE")) {
                return res.status(400).json({
                    error: "Email already exists"
                });
            }

            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully"
        });
    });
});


// ====================
// DELETE - Delete Student
// ====================
app.delete("/students/:id", (req, res) => {
    const id = req.params.id;

    const sql = "DELETE FROM students WHERE id = ?";

    db.run(sql, [id], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully"
        });
    });
});


// ====================
// Test Route
// ====================
app.get("/", (req, res) => {
    res.json({
        message: "Project 3 Database API is running!"
    });
});


// ====================
// Start Server
// ====================
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});