'use client';

import { logout } from "@/lib/auth";

export default function LogoutButton() {
  return (
    <button
      onClick={() => logout()}
      style={{
        padding: "6px 14px",
        borderRadius: 6,
        background: "transparent",
        border: "1px solid #e5e7eb",
        color: "#6b7280",
        fontSize: 13,
        cursor: "pointer",
      }}
    >
      ออกจากระบบ
    </button>
  );
}