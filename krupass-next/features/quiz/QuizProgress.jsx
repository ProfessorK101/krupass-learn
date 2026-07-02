/**
 * QuizProgress
 *
 * Displays quiz progress bar.
 */

export default function QuizProgress({ current, total }) {
  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#6b7280" }}>
          คำถามที่ {current} / {total}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#2563eb" }}>
          {Math.round(percentage)}%
        </span>
      </div>
      <div style={{
        height: 8,
        background: "#e5e7eb",
        borderRadius: 4,
        overflow: "hidden",
      }}>
        <div style={{
          height: "100%",
          width: `${percentage}%`,
          background: "#2563eb",
          borderRadius: 4,
          transition: "width 0.3s ease",
        }} />
      </div>
    </div>
  );
}