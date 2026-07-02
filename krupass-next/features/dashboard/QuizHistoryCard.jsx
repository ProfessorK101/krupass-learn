/**
 * QuizHistoryCard
 *
 * Displays quiz statistics and recent quiz history.
 */

export default function QuizHistoryCard({ quizStats, recentQuizzes }) {
  const { total, averageScore, totalQuestions, totalCorrect } = quizStats;

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        📊 ประวัติการสอบ
      </h3>

      {/* Stats Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: 12,
        marginBottom: 20,
      }}>
        <div style={{
          background: "#f9fafb",
          padding: "12px",
          borderRadius: 8,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#2563eb" }}>
            {total}
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>ครั้งที่สอบ</div>
        </div>
        <div style={{
          background: "#f9fafb",
          padding: "12px",
          borderRadius: 8,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#10b981" }}>
            {averageScore}%
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>คะแนนเฉลี่ย</div>
        </div>
        <div style={{
          background: "#f9fafb",
          padding: "12px",
          borderRadius: 8,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#1a1a2e" }}>
            {totalQuestions}
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>ข้อทั้งหมด</div>
        </div>
        <div style={{
          background: "#f9fafb",
          padding: "12px",
          borderRadius: 8,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#10b981" }}>
            {totalCorrect}
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>ข้อที่ถูก</div>
        </div>
      </div>

      {/* Recent Quizzes */}
      {recentQuizzes && recentQuizzes.length > 0 && (
        <div>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#6b7280",
            marginBottom: 10,
          }}>
            สอบล่าสุด
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {recentQuizzes.slice(0, 3).map((quiz, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  background: "#f9fafb",
                  borderRadius: 8,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e" }}>
                    {quiz.mode === "random" ? "🎲 สุ่ม" : quiz.mode === "chapter" ? "📖 บท" : "📚 วิชา"}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                    {quiz.totalQuestions} ข้อ
                  </div>
                </div>
                <div style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: quiz.score.percentage >= 70 ? "#10b981" : "#f59e0b",
                }}>
                  {quiz.score.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {total === 0 && (
        <div style={{
          textAlign: "center",
          padding: "20px",
          color: "#9ca3af",
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>📝</div>
          <div style={{ fontSize: 13 }}>ยังไม่มีประวัติการสอบ</div>
        </div>
      )}
    </div>
  );
}