import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "18px 14px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Admin Dashboard</h1>
      <p style={{ color: "#6b7280" }}>ยินดีต้อนรับ, {user.email}</p>
    </div>
  );
}