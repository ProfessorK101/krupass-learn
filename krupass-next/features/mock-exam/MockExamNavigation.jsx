"use client";

/**
 * MockExamNavigation
 *
 * Navigation bar for mock exam with question grid and action buttons.
 */

export default function MockExamNavigation({
  currentIndex,
  totalQuestions,
  answers,
  onQuestionClick,
  onSubmit,
  onPrevious,
  onNext,
}) {
  const getQuestionStatus = (index) => {
    if (index === currentIndex) return "current";
    if (answers[totalQuestions] !== undefined) return "answered";
    return "unanswered";
  };

  return (
    <div style={{
      background: "white",
      borderRadius: 12,
      padding: "20px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    }}>
      {/* Question Grid */}
      <div style={{ marginBottom: 20 }}>
        <div style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#6b7280",
          marginBottom: 12,
        }}>
          แถบนำทางคำถาม
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(40px, 1fr))",
          gap: 8,
        }}>
          {Array.from({ length: totalQuestions }).map((_, index) => {
            const status = getQuestionStatus(index);
            const bgColor = status === "current" ? "#2563eb" : status === "answered" ? "#10b981" : "#e5e7eb";
            const textColor = status === "current" || status === "answered" ? "white" : "#6b7280";

            return (
              <button
                key={index}
                onClick={() => onQuestionClick(index)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  border: "none",
                  background: bgColor,
                  color: textColor,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        display: "flex",
        gap: 10,
        justifyContent: "space-between",
      }}>
        <button
          onClick={onPrevious}
          disabled={currentIndex === 0}
          style={{
            flex: 1,
            padding: "10px 16px",
            borderRadius: 8,
            border: "1.5px solid #e5e7eb",
            background: "white",
            color: currentIndex === 0 ? "#9ca3af" : "#374151",
            fontSize: 14,
            cursor: currentIndex === 0 ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            fontWeight: 600,
          }}
        >
          ← ก่อนหน้า
        </button>

        <button
          onClick={onNext}
          disabled={currentIndex === totalQuestions - 1}
          style={{
            flex: 1,
            padding: "10px 16px",
            borderRadius: 8,
            border: "1.5px solid #e5e7eb",
            background: "white",
            color: currentIndex === totalQuestions - 1 ? "#9ca3af" : "#374151",
            fontSize: 14,
            cursor: currentIndex === totalQuestions - 1 ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            fontWeight: 600,
          }}
        >
          ถัดไป →
        </button>

        <button
          onClick={onSubmit}
          style={{
            flex: 1,
            padding: "10px 16px",
            borderRadius: 8,
            border: "none",
            background: "#dc2626",
            color: "white",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: "inherit",
            fontWeight: 600,
          }}
        >
          ส่งข้อสอบ
        </button>
      </div>
    </div>
  );
}