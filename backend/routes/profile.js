const express = require("express");
const pool = require("../db");
const bcrypt = require("bcryptjs");
const { auth } = require("../middleware/auth");

const router = express.Router();

// ดึงโปรไฟล์
router.get("/", auth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, username, email, role FROM users WHERE id = ?",
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

// ✅ อัปเดตโปรไฟล์
router.put("/", auth, async (req, res) => {
  const { username, email, password } = req.body;
  try {
    let query = "UPDATE users SET username=?, email=? WHERE id=?";
    let params = [username, email, req.user.id];

    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      query = "UPDATE users SET username=?, email=?, password=? WHERE id=?";
      params = [username, email, hashed, req.user.id];
    }

    await pool.query(query, params);
    res.json({ message: "Profile updated" });
  } catch (err) {
    res.status(500).json({ message: "Error updating profile" });
  }
});

module.exports = router;
