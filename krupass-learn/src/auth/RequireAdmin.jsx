/**
 * RequireAdmin
 *
 * Route guard component that protects admin-only routes.
 * - Shows loading spinner while auth is initializing.
 * - Redirects unauthenticated users to home via hash.
 * - Shows AccessDenied page for non-admin users.
 * - Renders children only for users with role "admin".
 *
 * RC1 Sprint A — Security Hardening
 */
import { useContext, useEffect } from "react";
import AuthContext from "./AuthContext.js";
import AccessDenied from "../pages/AccessDenied.jsx";

export default function RequireAdmin({ children }) {
  const { user, loading, isAuthenticated } = useContext(AuthContext);

  // Redirect unauthenticated users to home
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.hash = "#/dashboard";
    }
  }, [loading, isAuthenticated]);

  // Show loading spinner while auth is initializing
  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f6fa",
        fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      }}>
        <div style={{ fontSize: 14, color: "#6b7280" }}>กำลังตรวจสอบสิทธิ์...</div>
      </div>
    );
  }

  // Not authenticated — show redirect message (effect handles the redirect)
  if (!isAuthenticated) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f6fa",
        fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      }}>
        <div style={{ fontSize: 14, color: "#6b7280" }}>กำลังเปลี่ยนเส้นทาง...</div>
      </div>
    );
  }

  // Authenticated but not admin — show access denied
  const userRole = user?.role || "user";
  if (userRole !== "admin") {
    return <AccessDenied />;
  }

  // Authorized — render children
  return children;
}