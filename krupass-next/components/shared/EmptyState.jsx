"use client";

/**
 * EmptyState
 *
 * Reusable empty state component with icon, title, message, and optional action.
 * Used when lists or data are empty.
 *
 * RC1 Sprint C — Error Handling
 */
export default function EmptyState({
  icon = "📭",
  title = "ไม่มีข้อมูล",
  message = "ไม่พบข้อมูลในขณะนี้",
  actionLabel,
  onAction,
}) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 20px",
      textAlign: "center",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
    }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>{icon}</div>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 6px 0" }}>
        {title}
      </h3>
      <p style={{ fontSize: 14, color: "#6b7280", margin: "0 0 20px 0", lineHeight: 1.5, maxWidth: 320 }}>
        {message}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          aria-label={actionLabel}
          style={{
            padding: "10px 24px",
            background: "#1a1a2e",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 14,
            fontFamily: "inherit",
            fontWeight: 600,
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}