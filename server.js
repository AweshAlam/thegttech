const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const session = require("express-session");

dotenv.config();
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(session({
  secret: process.env.SESSION_SECRET || "secret123",
  resave: false,
  saveUninitialized: false,
}));

// Admin login route
app.post("/admin/login", (req, res) => {
  const { password } = req.body;
  if (password === process.env.ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, message: "Invalid password" });
  }
});

// Middleware to protect admin routes
function requireAdmin(req, res, next) {
  if (req.session.isAdmin) return next();
  res.status(403).json({ error: "Unauthorized" });
}

// Update content route
app.post("/admin/update", requireAdmin, (req, res) => {
  const { section, content } = req.body;
  // Save content to DB or file here
  console.log(`Updated ${section}:`, content);
  res.json({ success: true });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running");
});