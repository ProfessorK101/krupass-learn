"use client";

/**
 * QuizQuestion
 *
 * Displays a single question with answer options.
 */

export default function QuizQuestion({
  question,
  selectedAnswer,
  onSelect,
  onSubmit,
  showExplanation,
  isCorrect,
  disabled,
}) {
  if (!question) return null;

  const handleOptionClick = (option) => {
    if (!disabled) {
      onSelect(option);
    }
  };

  const getOptionStyle = (option) => {
    if (!showExplanation) {
      return {
        padding: "14px 16px",
        borderRadius: 8,
        border: selectedAnswer === option ? "2px solid #2563eb" : "1.5px solid #e5e7eb",
        background: selectedAnswer === option ? "#eff6ff" : "white",
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: 14,
        fontFamily: "inherit",
        textAlign: "left",
        transition: "all 0.2s",
      };
    }

    const isSelected = selectedAnswer === option;
    const isCorrectAnswer = option === question.correctAnswer;

    if (isCorrectAnswer) {
      return {
        padding: "14px 16px",
        borderRadius: 8,
        border: "2px solid #10b981",
        background: "#f0fdf4",
        cursor: "not-allowed",
        fontSize: 14,
        fontFamily: "inherit",
        textAlign: "left",
      };
    }

    if (isSelected && !isCorrect) {
      return {
        padding: "14px 16px",
        borderRadius: 8,
        border: "2px solid #dc2626",
        background: "#fef2f2",
        cursor: "not-allowed",
        fontSize: 14,
        fontFamily: "inherit",
        textAlign: "left",
      };
    }

    return {
      padding: "14px 16px",
      borderRadius: 8,
      border: "1.5px solid #e5e7eb",
      background: "#f9fafb",
      cursor: "not-allowed",
      fontSize: 14,
      fontFamily: "inherit",
      textAlign: "left",
      opacity: 0.6,
    };
  };

  return (
    <div style={{ background: "white", borderRadius: 12, padding: "24px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
      {/* Question */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span style={{
            background: "#2563eb",
            color: "white",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 12,
            fontWeight: 600,
          }}>
            {question.difficulty || "medium"}
          </span>
        </div>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#1a1a2e", lineHeight: 1.5 }}>
          {question.question}
        </h3>
      </div>

      {/* Options */}
      <div style={{ display: "grid", gap: 10 }}>
        {question.options?.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(option)}
            style={getOptionStyle(option)}
            disabled={disabled}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{
                background: selectedAnswer === option ? "#2563eb" : "#e5e7eb",
                color: selectedAnswer === option ? "white" : "#6b7280",
                borderRadius: "50%",
                width: 24,
                height: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 600,
                flexShrink: 0,
              }}>
                {String.fromCharCode(65 + index)}
              </span>
              <span style={{ flex: 1, textAlign: "left" }}>{option}</span>
              {showExplanation && option === question.correctAnswer && (
                <span style={{ color: "#10b981", fontSize: 18 }}>✓</span>
              )}
              {showExplanation && selectedAnswer === option && option !== question.correctAnswer && (
                <span style={{ color: "#dc2626", fontSize: 18 }}>✗</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Explanation */}
      {showExplanation && question.explanation && (
        <div style={{
          marginTop: 20,
          padding: "14px 16px",
          background: isCorrect ? "#f0fdf4" : "#fef2f2",
          border: `1px solid ${isCorrect ? "#10b981" : "#dc2626"}`,
          borderRadius: 8,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: isCorrect ? "#10b981" : "#dc2626", marginBottom: 6 }}>
            {isCorrect ? "✅ ถูกต้อง!" : "❌ คำตอบไม่ถูกต้อง"}
          </div>
          <div style={{ fontSize: 14, color: "#374151", lineHeight: 1.6 }}>
            {question.explanation}
          </div>
        </div>
      )}
    </div>
  );
}