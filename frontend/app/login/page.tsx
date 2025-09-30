// app/login/page.tsx
"use client";
import { useState } from "react";
import styles from "./login.module.css";

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form), // { username, password }
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.token) {
        throw new Error(data?.message || "Login failed");
      }

      // ✅ เก็บ token และ user ลง localStorage
      localStorage.setItem("token", data.token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      // ไปหน้า homepage
      location.href = "/homepage";
    } catch (e: any) {
      setErr(e.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <form className={styles.card} onSubmit={onSubmit}>
        <h1 className={styles.title}>เข้าสู่ระบบ</h1>

        {err && <div className={styles.error}>{err}</div>}

        <input
          className={styles.input}
          name="username"
          placeholder="ชื่อผู้ใช้"
          value={form.username}
          onChange={onChange}
          required
        />
        <input
          className={styles.input}
          name="password"
          type="password"
          placeholder="รหัสผ่าน"
          value={form.password}
          onChange={onChange}
          required
        />

        <button className={styles.button} disabled={loading}>
          {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        </button>

        <p className={styles.link}>
          ยังไม่มีบัญชี? <a href="/register">สมัครสมาชิก</a>
        </p>
      </form>
    </div>
  );
}
