"use client";

/**
 * QuizReview
 *
 * Displays review of wrong answers after quiz completion.
 */

export default function QuizReview({ wrongAnswers, onRetry, onExit }) {
  if (!wrongAnswers || wrongAnswers.length === 0) {
    return null;
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <div style={{
          background: "white",
          borderRadius: 16,
          padding: "24px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
          marginBottom: 20,
        }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 700, color: "#1a1a2e" }}>
            📝 รีวิวคำตอบที่ผิด
          </h2>
          <p style={{ margin: "0 0 24px", fontSize: 14, color: "#6b7280" }}>
            ดูคำอธิบายเพื่อเข้าใจเพิ่มเติม
          </p>
        </div>

        {wrongAnswers.map((item, index) => (
          <div
            key={index}
            style={{
              background: "white",
              borderRadius: 12,
              padding: "20px 24px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              marginBottom: 16,
            }}
          >
            <div style={{ marginBottom: 12 }}>
              <span style={{
                background: "#dc2626",
                color: "white",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 12,
                fontWeight: 600,
                marginRight: 8,
              }}>
                ข้อที่ {index + 1}
              </span>
              <span style={{
                background: "#fef2f2",
                color: "#dc2626",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 12,
                fontWeight: 600,
              }}>
                {item.question.difficulty || "medium"}
              </span>
            </div>

            <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "#1a1a2e", lineHeight: 1.5 }}>
              {item.question.question}
            </h3>

            <div style={{ marginBottom: 12 }}>
              <div style={{
                padding: "10px 14px",
                borderRadius: 8,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                marginBottom: 8,
              }}>
                <div style={{ fontSize: 12, color: "#dc2626", fontWeight: 600, marginBottom: 4 }}>
                  คำตอบของคุณ:
                </div>
                <div style={{ fontSize: 14, color: "#374151" }}>
                  {String(item.userAnswer)}
                </div>
              </div>

              <div style={{
                padding: "10px 14px",
                borderRadius: 8,
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}>
                <div style={{ fontSize: 12, color: "#10b981", fontWeight: 600, marginBottom: 4 }}>
                  คำตอบที่ถูกต้อง:
                </div>
                <div style={{ fontSize: 14, color: "#374151" }}>
                  {String(item.correctAnswer)}
                </div>
              </div>
            </div>

            {item.question.explanation && (
              <div style={{
                padding: "14px 16px",
                background: "#f9fafb",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#6b7280", marginBottom: 6 }}>
                  คำอธิบาย:
                </div>
                <div style={{ fontSize: 14, color: "#374151", lineHeight: 1.6 }}>
                  {item.question.explanation}
                </div>
              </div>
            )}
          </div>
        ))}

        <div style={{ display: "grid", gap: 10, marginTop: 24 }}>
          <button
            onClick={onRetry}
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
            🔄 ทำอีกครั้ง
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
  );
}