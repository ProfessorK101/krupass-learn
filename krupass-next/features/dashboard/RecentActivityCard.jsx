/**
 * RecentActivityCard
 *
 * Displays recently studied lessons.
 */

export default function RecentActivityCard({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <div style={{
        background: "white",
        borderRadius: 16,
        padding: "24px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
      }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
          📝 กิจกรรมล่าสุด
        </h3>
        <div style={{
          textAlign: "center",
          padding: "40px 20px",
          color: "#9ca3af",
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
          <div style={{ fontSize: 14 }}>ยังไม่มีกิจกรรม</div>
        </div>
      </div>
    );
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "เมื่อสักครู่";
    if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
    if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
    if (diffDays < 7) return `${diffDays} วันที่แล้ว`;
    return date.toLocaleDateString("th-TH");
  };

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        📝 กิจกรรมล่าสุด
      </h3>

      <div style={{ display: "grid", gap: 10 }}>
        {activities.slice(0, 5).map((activity, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 12px",
              background: "#f9fafb",
              borderRadius: 8,
            }}
          >
            <div style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "#dbeafe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              flexShrink: 0,
            }}>
              ✅
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#1a1a2e",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {activity.subId}
              </div>
              <div style={{
                fontSize: 11,
                color: "#6b7280",
                marginTop: 2,
              }}>
                {activity.sectionId} · {activity.topicId}
              </div>
            </div>
            <div style={{
              fontSize: 11,
              color: "#9ca3af",
              flexShrink: 0,
            }}>
              {formatDate(activity.timestamp)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}