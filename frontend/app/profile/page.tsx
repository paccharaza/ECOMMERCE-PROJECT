"use client";
import { useEffect, useState } from "react";
import { getToken } from "../../lib/auth";
import styles from "./profile.module.css";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.href = "/login";
      return;
    }
    fetch("http://localhost:5000/api/profile", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setProfile(data);
        setForm({ username: data.username, email: data.email, password: "" });
      })
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const token = getToken();
    const res = await fetch("http://localhost:5000/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      alert("อัปเดตข้อมูลสำเร็จ");
      setProfile({ ...profile, username: form.username, email: form.email });
      setEditMode(false);
    } else {
      alert(data.message || "อัปเดตไม่สำเร็จ");
    }
  };

  if (!profile) return <p>กำลังโหลด...</p>;

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <h1 className={styles.title}>โปรไฟล์ของฉัน</h1>

        {editMode ? (
          <div className={styles.info}>
            <input
              className={styles.input}
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Username"
            />
            <input
              className={styles.input}
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
            />
            <input
              className={styles.input}
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="New Password (ไม่บังคับ)"
            />
            <button className={styles.button} onClick={handleSave}>
              บันทึก
            </button>
            <button className={styles.button} onClick={() => setEditMode(false)}>
              ยกเลิก
            </button>
          </div>
        ) : (
          <div className={styles.info}>
            <div className={styles.item}>👤 <span>Username:</span> {profile.username}</div>
            <div className={styles.item}>📧 <span>Email:</span> {profile.email}</div>
            <div className={styles.item}>🎭 <span>Role:</span> {profile.role}</div>
            <button className={styles.button} onClick={() => setEditMode(true)}>
              ✏️ แก้ไขข้อมูล
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
