/**
 * OverallProgressCard
 *
 * Displays overall learning progress with circular indicator.
 */

export default function OverallProgressCard({ data }) {
  const { percentage, completed, total } = data;

  const getColor = () => {
    if (percentage >= 80) return "#10b981";
    if (percentage >= 50) return "#f59e0b";
    return "#2563eb";
  };

  const getMessage = () => {
    if (percentage >= 100) return "🎉 เสร็จสมบูรณ์!";
    if (percentage >= 80) return "ยอดเยี่ยม! ใกล้เสร็จแล้ว";
    if (percentage >= 50) return "ดีมาก! ครึ่งทางแล้ว";
    if (percentage >= 25) return "กำลังทำได้ดี";
    return "เริ่มต้นการเรียนรู้";
  };

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        📈 ความคืบหน้าโดยรวม
      </h3>

      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
      }}>
        <div style={{
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: `conic-gradient(${getColor()} ${percentage * 3.6}deg, #e5e7eb 0deg)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <div style={{
            width: 110,
            height: 110,
            borderRadius: "50%",
            background: "white",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: "#1a1a2e" }}>
              {percentage}%
            </div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              {completed}/{total}
            </div>
          </div>
        </div>
      </div>

      <div style={{
        background: "#f9fafb",
        padding: "12px 16px",
        borderRadius: 8,
        textAlign: "center",
      }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 }}>
          {getMessage()}
        </div>
        <div style={{ fontSize: 12, color: "#6b7280" }}>
          เรียนแล้ว {completed} จาก {total} บท
        </div>
      </div>
    </div>
  );
}