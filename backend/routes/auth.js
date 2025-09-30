const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const router = express.Router();
// routes/auth.js
const JWT_SECRET = process.env.JWT_SECRET;

router.post("/register", async (req, res) => {
  const { username, password, email, role } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  await pool.query("INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)", 
    [username, hashedPassword, email, role || "user"]);
  res.json({ message: "Register success" });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
  if (rows.length === 0) return res.status(401).json({ message: "User not found" });

  const user = rows[0];
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

  // ใส่ username + role ลง payload ด้วย จะได้อ่านจาก token ฝั่ง client ได้
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET, // ต้องตรงกับที่ verify ใน middleware
    { expiresIn: "1h" }
  );

  // ส่งข้อมูลผู้ใช้กลับมาด้วย (เผื่ออ่านตรงๆ ไม่ต้อง decode token)
  res.json({ token, user: { username: user.username, role: user.role } });
});


module.exports = router;
