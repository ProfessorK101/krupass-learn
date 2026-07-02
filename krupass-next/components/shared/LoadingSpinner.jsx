/**
 * LoadingSpinner
 *
 * Reusable loading spinner component with optional message.
 * Used by all pages for their loading states.
 *
 * RC1 Sprint C — Error Handling
 */
export default function LoadingSpinner({ message = "กำลังโหลด...", fullPage = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: fullPage ? "100vh" : "200px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        background: fullPage ? "#f5f6fa" : "transparent",
        fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
        padding: 20,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: 36,
          height: 36,
          border: "3px solid #e5e7eb",
          borderTop: "3px solid #1a1a2e",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }}
      />
      <div style={{ fontSize: 14, color: "#6b7280" }}>{message}</div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}