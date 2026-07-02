'use client';

import { login } from "@/lib/auth";
import { useState } from "react";

export default function LoginPage() {
  const [error, setError] = useState("");

  async function handleSubmit(formData) {
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f6fa" }}>
      <form
        action={handleSubmit}
        style={{ background: "#fff", padding: 32, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.1)", minWidth: 320, display: "flex", flexDirection: "column", gap: 12 }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, textAlign: "center" }}>เข้าสู่ระบบ</h1>
        <p style={{ color: "#6b7280", textAlign: "center", fontSize: 14 }}>Krupass Learn</p>
        {error && (
          <div style={{ background: "#fee2e2", color: "#dc2626", padding: "8px 12px", borderRadius: 6, fontSize: 13 }}>
            {error}
          </div>
        )}
        <input type="email" name="email" placeholder="Email" required style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14 }} />
        <input type="password" name="password" placeholder="Password" required style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14 }} />
        <button type="submit" style={{ padding: "10px", borderRadius: 6, background: "#1a1a2e", color: "#fff", border: "none", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
          เข้าสู่ระบบ
        </button>
        <div style={{ background: "#f0f9ff", padding: "10px", borderRadius: 6, fontSize: 12, color: "#0369a1" }}>
          <strong>Demo Mode:</strong> admin@krupass.learn / krupass123
        </div>
        <a href="/register" style={{ textAlign: "center", fontSize: 13, color: "#3b82f6" }}>สมัครสมาชิก</a>
      </form>
    </div>
  );
}