"use client";
import { useEffect, useState } from "react";
import styles from "./Home.module.css";
import { getToken, clearToken, parseJwt, JwtUser } from "../../lib/auth";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url?: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<JwtUser | null>(null);

  useEffect(() => {
    // โหลดสินค้า
    fetch("http://localhost:5000/api/products")
      .then((res) => res.json())
      .then((data: Product[]) => setProducts(data))
      .catch((err) => setError("Fetch error: " + String(err)));

    // ✅ ดึง user จาก localStorage
    const t = getToken();
    if (t) {
      const u = localStorage.getItem("user");
      if (u) {
        setMe(JSON.parse(u)); // ใช้ user ที่ backend ส่งมา
      } else {
        setMe(parseJwt(t)); // fallback ถ้าไม่มี user ใน localStorage
      }
    }
  }, []);

  const handleLogout = () => {
    clearToken();
    localStorage.removeItem("user");
    setMe(null);
    window.location.href = "/login";
  };

  // ✅ กรอง realtime
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>🛍️ My Online Shop</h1>
        <p>เลือกซื้อสินค้าที่คุณชื่นชอบได้เลย</p>

        {/* แถบผู้ใช้มุมขวา */}
        <div className={styles.userBar}>
          {me?.username ? (
            <>
              <span className={styles.userText}>
                {me.username} <em>({me.role || "user"})</em>
              </span>
              <button className={styles.logoutBtn} onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <a className={styles.loginLink} href="/login">
              Login
            </a>
          )}
        </div>
      </header>

      {/* ช่องค้นหา */}
      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="🔍 ค้นหาสินค้า..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <main className={styles.grid}>
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div key={product.id} className={styles.card}>
              <img
                src={product.image_url || "/no-image.png"}
                alt={product.name}
                className={styles.image}
              />
              <h2>{product.name}</h2>
              <p className={styles.description}>{product.description}</p>
              <span className={styles.price}>฿ {product.price}</span>
            </div>
          ))
        ) : (
          <p className={styles.loading}>ไม่พบสินค้าที่ค้นหา</p>
        )}
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} My Online Shop
      </footer>
    </div>
  );
}
