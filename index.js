const express = require("express");
const bodyParser = require("body-parser");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 2
});

app.get("/", (req, res) => {
  res.redirect("/books");
});

app.get("/books", (req, res) => {
  console.log("GET /books called");
  const sql = "SELECT * FROM books ORDER BY id";
  pool.query(sql, [], (err, result) => {
    if (err) {
      console.log("Error loading book list:", err.message);
      return res.send("Something went wrong loading the books.");
    }
    res.render("data", { model: result.rows });
  });
});

app.get("/books/create", (req, res) => {
  res.render("editor", { model: {} });
});

app.post("/books/create", (req, res) => {
  const sql =
    "INSERT INTO books (title, author, comments) VALUES ($1, $2, $3)";
  const params = [req.body.title, req.body.author, req.body.comments];

  pool.query(sql, params, (err) => {
    if (err) {
      console.log("Could not insert new book:", err.message);
    } else {
      console.log("New book added:", req.body.title);
    }
    res.redirect("/books");
  });
});

app.get("/books/edit/:id", (req, res) => {
  const sql = "SELECT * FROM books WHERE id = $1";

  pool.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.log("Error loading book to edit:", err.message);
      return res.send("Could not load book for editing.");
    }

    if (result.rows.length === 0) {
      console.log("Tried to edit a book that does not exist. id =", req.params.id);
      return res.redirect("/books");
    }

    res.render("editor", { model: result.rows[0] });
  });
});

app.post("/books/edit/:id", (req, res) => {
  const sql =
    "UPDATE books SET title = $1, author = $2, comments = $3 WHERE id = $4";
  const params = [
    req.body.title,
    req.body.author,
    req.body.comments,
    req.params.id
  ];

  pool.query(sql, params, (err) => {
    if (err) {
      console.log("Update failed for book id", req.params.id, ":", err.message);
    } else {
      console.log("Book updated. id =", req.params.id);
    }
    res.redirect("/books");
  });
});

app.get("/books/delete/:id", (req, res) => {
  const sql = "DELETE FROM books WHERE id = $1";

  pool.query(sql, [req.params.id], (err) => {
    if (err) {
      console.log("Delete failed for book id", req.params.id, ":", err.message);
    } else {
      console.log("Book deleted. id =", req.params.id);
    }
    res.redirect("/books");
  });
});

app.listen(port, () => {
  console.log("Book app listening on port", port);
});
