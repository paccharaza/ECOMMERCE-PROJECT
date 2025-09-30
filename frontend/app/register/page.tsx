"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./register.module.css";

export default function RegisterPage() {
    const router = useRouter();
    const [form, setForm] = useState({ username: "", email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState<string | null>(null);

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr(null);
        setLoading(true);
        try {
            const res = await fetch("http://localhost:5000/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || "Register failed");
            // สมัครสำเร็จ → พาไปหน้า login
            router.push("/login");
        } catch (e: any) {
            setErr(e.message || "เกิดข้อผิดพลาด");
        } finally {
            setLoading(false);
        }
    };

    return (
                <div className={styles.wrapper}>
                    <form className={styles.card} onSubmit={onSubmit}>
                        <h1>สมัครสมาชิก</h1>
                        {err && <div className={styles.error}>{err}</div>}
                        <input name="username" placeholder="ชื่อ" value={form.username} onChange={onChange} required />
                        <input name="email" placeholder="อีเมล" type="email" value={form.email} onChange={onChange} required />
                        <input name="password" placeholder="รหัสผ่าน" type="password" value={form.password} onChange={onChange} required />
                        <button type="submit" disabled={loading}>
                            {loading ? "กำลังสมัคร..." : "สมัครสมาชิก"}
                        </button>
                        <p className={styles.note}>
                            มีบัญชีแล้ว? <a href="/login">เข้าสู่ระบบ</a>
                        </p>
                    </form>
                </div>
    );
}
