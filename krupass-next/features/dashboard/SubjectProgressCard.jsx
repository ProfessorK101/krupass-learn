/**
 * SubjectProgressCard
 *
 * Displays progress by subject with progress bars.
 */

export default function SubjectProgressCard({ subjects }) {
  if (!subjects || subjects.length === 0) {
    return null;
  }

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        📚 ความคืบหน้าตามวิชา
      </h3>

      <div style={{ display: "grid", gap: 16 }}>
        {subjects.map((subject) => (
          <div key={subject.id}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 6,
            }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#374151" }}>
                {subject.title}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#6b7280" }}>
                {subject.percentage}%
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
                width: `${subject.percentage}%`,
                background: subject.percentage >= 80 ? "#10b981" : subject.percentage >= 50 ? "#f59e0b" : "#2563eb",
                borderRadius: 4,
                transition: "width 0.3s ease",
              }} />
            </div>
            <div style={{
              fontSize: 12,
              color: "#9ca3af",
              marginTop: 4,
            }}>
              {subject.completed} / {subject.total} บท
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}