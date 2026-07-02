"use client";

/**
 * MockExamResult
 *
 * Displays exam result with score and options.
 */

export default function MockExamResult({ result, onViewAnalysis, onRetry, onExport, onExit }) {
  const { percentage, correct, incorrect, unanswered, total, duration, passed } = result;

  const formatDuration = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const getEmoji = () => {
    if (percentage >= 90) return "🏆";
    if (percentage >= 70) return "🎉";
    if (percentage >= 50) return "👍";
    return "💪";
  };

  const getMessage = () => {
    if (percentage >= 90) return "ยอดเยี่ยม! ทำได้ดีมาก";
    if (percentage >= 70) return "ดีมาก! ผ่านเกณฑ์";
    if (percentage >= 50) return "พยายามอีกนิดนะ";
    return "ให้โอกาสตัวเองอีกครั้ง";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <div style={{
          background: "white",
          borderRadius: 16,
          padding: "32px 28px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
          textAlign: "center",
        }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>{getEmoji()}</div>
          <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, color: "#1a1a2e" }}>
            {getMessage()}
          </h1>
          <p style={{ margin: "0 0 32px", fontSize: 14, color: "#6b7280" }}>
            {passed ? "คุณผ่านเกณฑ์!" : "ยังไม่ผ่านเกณฑ์ 70%"}
          </p>

          {/* Score Circle */}
          <div style={{
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: `conic-gradient(${passed ? "#10b981" : "#f59e0b"} ${percentage * 3.6}deg, #e5e7eb 0deg)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 32px",
          }}>
            <div style={{
              width: 130,
              height: 130,
              borderRadius: "50%",
              background: "white",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#1a1a2e" }}>
                {percentage}%
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                {correct}/{total} ข้อ
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
            marginBottom: 32,
          }}>
            <div style={{
              background: "#f9fafb",
              padding: "12px 8px",
              borderRadius: 8,
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#10b981" }}>
                {correct}
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>ถูกต้อง</div>
            </div>
            <div style={{
              background: "#f9fafb",
              padding: "12px 8px",
              borderRadius: 8,
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#dc2626" }}>
                {incorrect}
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>ผิด</div>
            </div>
            <div style={{
              background: "#f9fafb",
              padding: "12px 8px",
              borderRadius: 8,
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#f59e0b" }}>
                {unanswered}
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>ไม่ตอบ</div>
            </div>
          </div>

          {/* Time */}
          <div style={{
            background: "#f9fafb",
            padding: "12px",
            borderRadius: 8,
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}>
            <span style={{ fontSize: 16 }}>⏱️</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#374151" }}>
              เวลาที่ใช้: {formatDuration(duration)}
            </span>
          </div>

          {/* Actions */}
          <div style={{ display: "grid", gap: 10 }}>
            {incorrect > 0 && (
              <button
                onClick={onViewAnalysis}
                style={{
                  padding: "12px 24px",
                  borderRadius: 8,
                  border: "none",
                  background: "#2563eb",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                📝 ดูคำตอบที่ผิด ({incorrect} ข้อ)
              </button>
            )}
            <button
              onClick={onRetry}
              style={{
                padding: "12px 24px",
                borderRadius: 8,
                border: "1.5px solid #e5e7eb",
                background: "white",
                color: "#374151",
                fontSize: 14,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              🔄 สอบอีกครั้ง
            </button>
            <button
              onClick={onExport}
              style={{
                padding: "12px 24px",
                borderRadius: 8,
                border: "1.5px solid #e5e7eb",
                background: "white",
                color: "#374151",
                fontSize: 14,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              📥 บันทึกผลสอบ
            </button>
            <button
              onClick={onExit}
              style={{
                padding: "12px 24px",
                borderRadius: 8,
                border: "1.5px solid #e5e7eb",
                background: "white",
                color: "#374151",
                fontSize: 14,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              กลับ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}