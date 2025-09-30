// routes/admin.js
const express = require("express");
const { auth, authAdmin } = require("../middleware/auth");
const pool = require("../db");

const router = express.Router();

// 📦 ดึงสินค้าทั้งหมด (สำหรับ admin)
router.get("/products", auth, authAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM products");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching products" });
  }
});

// ➕ เพิ่มสินค้าใหม่
router.post("/products", auth, authAdmin, async (req, res) => {
  try {
    const { name, description, price, image_url } = req.body;
    if (!name || !price) {
      return res.status(400).json({ message: "กรุณากรอกชื่อและราคาสินค้า" });
    }

    await pool.query(
      "INSERT INTO products (name, description, price, image_url) VALUES (?, ?, ?, ?)",
      [name, description, price, image_url || null]
    );

    res.json({ message: "เพิ่มสินค้าเรียบร้อยแล้ว" });
  } catch (err) {
    res.status(500).json({ message: "Error adding product" });
  }
});

// ✏️ แก้ไขสินค้า
router.put("/products/:id", auth, authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, image_url } = req.body;

    await pool.query(
      "UPDATE products SET name=?, description=?, price=?, image_url=? WHERE id=?",
      [name, description, price, image_url || null, id]
    );

    res.json({ message: "แก้ไขสินค้าเรียบร้อยแล้ว" });
  } catch (err) {
    res.status(500).json({ message: "Error updating product" });
  }
});

// 🗑️ ลบสินค้า
router.delete("/products/:id", auth, authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM products WHERE id=?", [id]);
    res.json({ message: "ลบสินค้าเรียบร้อยแล้ว" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting product" });
  }
});

module.exports = router;
