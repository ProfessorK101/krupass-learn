import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function AppLayout({ children }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div style={{ fontFamily: "var(--font-sarabun), sans-serif", background: "#f5f6fa", minHeight: "100vh", color: "#1a1a2e" }}>
      {children}
    </div>
  );
}