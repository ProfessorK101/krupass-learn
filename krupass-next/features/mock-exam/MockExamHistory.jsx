"use client";

/**
 * MockExamHistory
 *
 * Displays exam history with statistics and retry options.
 */

import mockExamService from "@/lib/services/mock-exam";

export default function MockExamHistory({ onBack, onRetry }) {
  const history = mockExamService.getExamHistory();
  const stats = mockExamService.getExamStats();

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            color: "#2563eb",
            fontSize: 14,
            cursor: "pointer",
            marginBottom: 20,
            fontFamily: "inherit",
          }}
        >
          ← กลับ
        </button>

        <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, color: "#1a1a2e" }}>
          📊 ประวัติการสอบ
        </h1>
        <p style={{ margin: "0 0 32px", fontSize: 14, color: "#6b7280" }}>
          ดูผลสอบและวิเคราะห์ประสิทธิภาพ
        </p>

        {/* Statistics */}
        {history.length > 0 && (
          <div style={{
            background: "white",
            borderRadius: 16,
            padding: "24px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            marginBottom: 24,
          }}>
            <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 600, color: "#1a1a2e" }}>
              📈 สถิติโดยรวม
            </h2>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: 16,
            }}>
              <div style={{
                background: "#f9fafb",
                padding: "16px",
                borderRadius: 8,
                textAlign: "center",
              }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#2563eb" }}>
                  {stats.totalExams}
                </div>
                <div style={{ fontSize: 13, color: "#6b7280" }}>ครั้งที่สอบ</div>
              </div>
              <div style={{
                background: "#f9fafb",
                padding: "16px",
                borderRadius: 8,
                textAlign: "center",
              }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#10b981" }}>
                  {stats.averagePercentage}%
                </div>
                <div style={{ fontSize: 13, color: "#6b7280" }}>คะแนนเฉลี่ย</div>
              </div>
              <div style={{
                background: "#f9fafb",
                padding: "16px",
                borderRadius: 8,
                textAlign: "center",
              }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#1a1a2e" }}>
                  {stats.totalQuestions}
                </div>
                <div style={{ fontSize: 13, color: "#6b7280" }}>ข้อทั้งหมด</div>
              </div>
              <div style={{
                background: "#f9fafb",
                padding: "16px",
                borderRadius: 8,
                textAlign: "center",
              }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#10b981" }}>
                  {stats.passRate}%
                </div>
                <div style={{ fontSize: 13, color: "#6b7280" }}>อัตราผ่าน</div>
              </div>
            </div>
          </div>
        )}

        {/* History List */}
        {history.length === 0 ? (
          <div style={{
            background: "white",
            borderRadius: 16,
            padding: "48px 24px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📝</div>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
              ยังไม่มีประวัติการสอบ
            </h3>
            <p style={{ margin: "0 0 24px", fontSize: 14, color: "#6b7280" }}>
              เริ่มสอบเพื่อดูผลลัพธ์ที่นี่
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {history.map((exam, index) => (
              <div
                key={index}
                style={{
                  background: "white",
                  borderRadius: 12,
                  padding: "20px 24px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 12,
                }}>
                  <div>
                    <div style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: "#1a1a2e",
                      marginBottom: 4,
                    }}>
                      {exam.preset === "custom" ? "⚙️ สร้างเอง" : exam.preset}
                    </div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>
                      {formatDate(exam.endTime)}
                    </div>
                  </div>
                  <div style={{
                    background: exam.result?.passed ? "#10b981" : "#f59e0b",
                    color: "white",
                    padding: "4px 10px",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                  }}>
                    {exam.result?.percentage}%
                  </div>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 8,
                  marginBottom: 16,
                  fontSize: 13,
                }}>
                  <div>
                    <span style={{ color: "#6b7280" }}>ข้อสอบ: </span>
                    <span style={{ fontWeight: 600, color: "#374151" }}>
                      {exam.questions.length} ข้อ
                    </span>
                  </div>
                  <div>
                    <span style={{ color: "#6b7280" }}>ถูก: </span>
                    <span style={{ fontWeight: 600, color: "#10b981" }}>
                      {exam.result?.correct}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: "#6b7280" }}>เวลา: </span>
                    <span style={{ fontWeight: 600, color: "#374151" }}>
                      {formatDuration(exam.result?.duration || 0)}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => onRetry(exam.id)}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 6,
                      border: "1.5px solid #e5e7eb",
                      background: "white",
                      color: "#374151",
                      fontSize: 13,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontWeight: 600,
                    }}
                  >
                    🔄 สอบอีกครั้ง
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}