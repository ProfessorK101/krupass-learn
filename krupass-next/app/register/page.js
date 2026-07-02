'use client';

import { register } from "@/lib/auth";

export default function RegisterPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f6fa" }}>
      <form
        action={register}
        style={{ background: "#fff", padding: 32, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)", minWidth: 320, display: "flex", flexDirection: "column", gap: 12 }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, textAlign: "center" }}>สมัครสมาชิก</h1>
        <p style={{ color: "#6b7280", textAlign: "center", fontSize: 14 }}>Krupass Learn</p>
        <input type="email" name="email" placeholder="Email" required style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14 }} />
        <input type="password" name="password" placeholder="Password" required style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14 }} />
        <button type="submit" style={{ padding: "10px", borderRadius: 6, background: "#1a1a2e", color: "#fff", border: "none", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
          สมัครสมาชิก
        </button>
        <a href="/login" style={{ textAlign: "center", fontSize: 13, color: "#3b82f6" }}>เข้าสู่ระบบ</a>
      </form>
    </div>
  );
}