"use client";
import { useEffect, useState } from "react";
import { getToken, getUser } from "../../lib/auth";
import styles from "./admin.module.css";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url?: string;
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<Product>>({});

  const token = getToken();

  useEffect(() => {
    const user = getUser();
    if (!token || user?.role !== "admin") {
      alert("คุณไม่มีสิทธิ์เข้าถึงหน้านี้");
      window.location.href = "/login";
      return;
    }
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      setError(String(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("แน่ใจว่าต้องการลบ?")) return;
    await fetch(`http://localhost:5000/api/admin/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    loadProducts();
  };

  const handleSave = async () => {
    const method = editing ? "PUT" : "POST";
    const url = editing
      ? `http://localhost:5000/api/admin/products/${editing.id}`
      : "http://localhost:5000/api/admin/products";

    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });

    setForm({});
    setEditing(null);
    loadProducts();
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>📦 Admin Product Management</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>ชื่อสินค้า</th>
            <th>ราคา</th>
            <th>รูป</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>฿{p.price}</td>
              <td>
                <img src={p.image_url || "/no-image.png"} width={60} className={styles.image} />
              </td>
              <td className={styles.actions}>
                <button
                  className={styles.edit}
                  onClick={() => {
                    setEditing(p);
                    setForm(p);
                  }}
                >
                  แก้ไข
                </button>
                <button className={styles.delete} onClick={() => handleDelete(p.id)}>
                  ลบ
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✅ Modal Popup */}
      {editing && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <button className={styles.closeBtn} onClick={() => setEditing(null)}>✖</button>
            <h2 className={styles.modalHeader}>✏️ แก้ไขสินค้า</h2>
            <input
              className={styles.input}
              placeholder="ชื่อสินค้า"
              value={form.name || ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className={styles.input}
              placeholder="รายละเอียด"
              value={form.description || ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              className={styles.input}
              type="number"
              placeholder="ราคา"
              value={form.price || ""}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            />
            <input
              className={styles.input}
              placeholder="ลิงก์รูปภาพ"
              value={form.image_url || ""}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            />
            <div className={styles.modalActions}>
              <button className={styles.cancel} onClick={() => setEditing(null)}>ยกเลิก</button>
              <button className={styles.save} onClick={handleSave}>บันทึก</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
