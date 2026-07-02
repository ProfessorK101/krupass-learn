"use client";

/**
 * StudyRecommendationCard
 *
 * Displays recommended next lesson and quiz.
 */

export default function StudyRecommendationCard({ nextLesson, nextQuiz }) {
  const hasRecommendation = nextLesson || nextQuiz;

  if (!hasRecommendation) {
    return (
      <div style={{
        background: "white",
        borderRadius: 16,
        padding: "24px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
      }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
          💡 แนะนำสำหรับคุณ
        </h3>
        <div style={{
          textAlign: "center",
          padding: "40px 20px",
          color: "#9ca3af",
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
          <div style={{ fontSize: 14 }}>ยอดเยี่ยม! คุณเรียนครบทุกบทแล้ว</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        💡 แนะนำสำหรับคุณ
      </h3>

      <div style={{ display: "grid", gap: 12 }}>
        {nextLesson && (
          <div style={{
            padding: "16px",
            background: "#eff6ff",
            borderRadius: 12,
            border: "1px solid #bfdbfe",
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 8,
            }}>
              <span style={{ fontSize: 20 }}>📖</span>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#2563eb" }}>
                บทเรียนถัดไป
              </div>
            </div>
            <div style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#1a1a2e",
              marginBottom: 4,
            }}>
              {nextLesson.title}
            </div>
            <div style={{
              fontSize: 12,
              color: "#6b7280",
              marginBottom: 12,
            }}>
              {nextLesson.sectionId} · {nextLesson.topicId}
            </div>
            <button
              onClick={() => {
                // Navigate to lesson
                window.location.hash = `#/study/${nextLesson.sectionId}/${nextLesson.topicId}/${nextLesson.subId}`;
              }}
              style={{
                padding: "8px 16px",
                borderRadius: 6,
                border: "none",
                background: "#2563eb",
                color: "white",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              เริ่มเรียน
            </button>
          </div>
        )}

        {nextQuiz && (
          <div style={{
            padding: "16px",
            background: "#fef3c7",
            borderRadius: 12,
            border: "1px solid #fde68a",
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 8,
            }}>
              <span style={{ fontSize: 20 }}>📝</span>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#f59e0b" }}>
                แนะนำการสอบ
              </div>
            </div>
            <div style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#1a1a2e",
              marginBottom: 4,
            }}>
              {nextQuiz.reason}
            </div>
            <div style={{
              fontSize: 12,
              color: "#6b7280",
              marginBottom: 12,
            }}>
              {nextQuiz.mode === "random" ? "🎲 สุ่ม" : "📖 บท"} · {nextQuiz.subjectId}
            </div>
            <button
              onClick={() => {
                // Navigate to quiz
                window.location.hash = `#/quiz?mode=${nextQuiz.mode}&subject=${nextQuiz.subjectId}&chapter=${nextQuiz.chapterId || ""}`;
              }}
              style={{
                padding: "8px 16px",
                borderRadius: 6,
                border: "none",
                background: "#f59e0b",
                color: "white",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              เริ่มสอบ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}