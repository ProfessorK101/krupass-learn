/**
 * StudyStreakCard
 *
 * Displays study streak (consecutive days).
 */

export default function StudyStreakCard({ streak }) {
  const getMessage = () => {
    if (streak >= 30) return "🔥 เรียนติดต่อกัน 1 เดือน!";
    if (streak >= 14) return "🔥 เรียนติดต่อกัน 2 สัปดาห์!";
    if (streak >= 7) return "🔥 เรียนติดต่อกัน 1 สัปดาห์!";
    if (streak >= 3) return "👍 เรียนติดต่อกัน 3 วัน";
    if (streak >= 1) return "📚 เริ่มต้น streak";
    return "😴 ยังไม่มี streak";
  };

  const getEmoji = () => {
    if (streak >= 30) return "🔥";
    if (streak >= 14) return "🔥";
    if (streak >= 7) return "🔥";
    if (streak >= 3) return "👍";
    if (streak >= 1) return "📚";
    return "😴";
  };

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        🔥 วันที่เรียนติดต่อกัน
      </h3>

      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 0",
      }}>
        <div style={{
          fontSize: 64,
          marginBottom: 12,
        }}>
          {getEmoji()}
        </div>
        <div style={{
          fontSize: 36,
          fontWeight: 700,
          color: "#1a1a2e",
          marginBottom: 8,
        }}>
          {streak} วัน
        </div>
        <div style={{
          fontSize: 14,
          color: "#6b7280",
          textAlign: "center",
        }}>
          {getMessage()}
        </div>
      </div>

      {streak > 0 && (
        <div style={{
          background: "#fef3c7",
          padding: "10px 14px",
          borderRadius: 8,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 13, color: "#92400e" }}>
            ยอดเยี่ยม! เรียนต่อเนื่องอีก 1 วันเพื่อเพิ่ม streak
          </div>
        </div>
      )}
    </div>
  );
}