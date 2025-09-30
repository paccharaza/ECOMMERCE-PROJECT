const express = require("express");
const pool = require("../db");
const { auth, authAdmin } = require("../middleware/auth");
const multer = require("multer");
const path = require("path");

const router = express.Router();

/** ---------- Multer: อัปโหลดไฟล์ ---------- */
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

/** ---------- GET: สินค้าทั้งหมด ---------- */
router.get("/", async (req, res) => {
  try {
    const search = req.query.search || "";
    let rows;

    if (search) {
      [rows] = await pool.query(
        "SELECT * FROM products WHERE name LIKE ? OR description LIKE ?",
        [`%${search}%`, `%${search}%`]
      );
    } else {
      [rows] = await pool.query("SELECT * FROM products");
    }

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching products" });
  }
});

/** ---------- POST: เพิ่มสินค้า (ไฟล์หรือ URL ก็ได้) ---------- */
router.post("/", auth, authAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, image_url } = req.body;

    // กำหนด imageUrl ตามลำดับความสำคัญ: ไฟล์ > URL ที่ส่งมา > null
    const imageUrl = req.file
      ? `http://localhost:5000/uploads/${req.file.filename}`
      : (image_url || null);

    const [result] = await pool.query(
      "INSERT INTO products (name, description, price, image_url) VALUES (?, ?, ?, ?)",
      [name, description, price, imageUrl]
    );

    res.json({
      id: result.insertId,
      name,
      description,
      price: Number(price),
      image_url: imageUrl,
      message: "Product added successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding product" });
  }
});

/** ---------- PUT: อัปเดตสินค้า (ไฟล์หรือ URL ก็ได้) ---------- */
router.put("/:id", auth, authAdmin, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, image_url } = req.body;

    // ถ้ามีไฟล์ → ใช้ไฟล์; ถ้าไม่มีไฟล์แต่ส่ง image_url → ใช้ URL; ถ้าไม่ส่ง → ไม่แตะ image_url
    if (req.file) {
      const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
      await pool.query(
        "UPDATE products SET name=?, description=?, price=?, image_url=? WHERE id=?",
        [name, description, price, imageUrl, id]
      );
    } else if (typeof image_url !== "undefined") {
      await pool.query(
        "UPDATE products SET name=?, description=?, price=?, image_url=? WHERE id=?",
        [name, description, price, image_url || null, id]
      );
    } else {
      await pool.query(
        "UPDATE products SET name=?, description=?, price=? WHERE id=?",
        [name, description, price, id]
      );
    }

    res.json({ message: "Product updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating product" });
  }
});

/** ---------- DELETE: ลบสินค้า ---------- */
router.delete("/:id", auth, authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM products WHERE id=?", [id]);
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting product" });
  }
});

module.exports = router;
