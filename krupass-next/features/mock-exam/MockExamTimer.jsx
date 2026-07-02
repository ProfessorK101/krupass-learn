/**
 * MockExamTimer
 *
 * Countdown timer for mock exam.
 */

export default function MockExamTimer({ timeLeft }) {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const formatTime = (mins, secs) => {
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getColor = () => {
    if (timeLeft <= 60) return "#dc2626"; // Red when < 1 min
    if (timeLeft <= 300) return "#f59e0b"; // Orange when < 5 min
    return "#1a1a2e";
  };

  const getMessage = () => {
    if (timeLeft <= 60) return "⚠️ เหลือเวลาน้อย!";
    if (timeLeft <= 300) return "⏰ เหลือ 5 นาที";
    return "";
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 4,
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "white",
        padding: "6px 14px",
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}>
        <span style={{ fontSize: 14 }}>⏱️</span>
        <span style={{
          fontSize: 16,
          fontWeight: 700,
          color: getColor(),
          fontFamily: "monospace",
        }}>
          {formatTime(minutes, seconds)}
        </span>
      </div>
      {getMessage() && (
        <div style={{
          fontSize: 11,
          color: getColor(),
          fontWeight: 600,
        }}>
          {getMessage()}
        </div>
      )}
    </div>
  );
}