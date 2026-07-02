"use client";

/**
 * QuestionPreview
 *
 * Modal preview of a question as students would see it.
 */
export default function QuestionPreview({ question, onClose }) {
  if (!question) return null;

  const difficultyColors = {
    easy: { bg: "#dcfce7", color: "#16a34a" },
    medium: { bg: "#fef3c7", color: "#d97706" },
    hard: { bg: "#fce7f3", color: "#db2777" },
    expert: { bg: "#f3e8ff", color: "#7c3aed" },
  };

  const diffColor = difficultyColors[question.difficulty] || difficultyColors.medium;

  const styles = {
    overlay: {
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: "white",
      borderRadius: 12,
      padding: 32,
      maxWidth: 700,
      width: "90%",
      maxHeight: "80vh",
      overflow: "auto",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 20,
    },
    title: { fontSize: 18, fontWeight: 700, color: "#1a1a2e", margin: 0 },
    badge: {
      display: "inline-block",
      padding: "3px 10px",
      borderRadius: 4,
      fontSize: 12,
      fontWeight: 600,
      marginLeft: 8,
    },
    meta: { fontSize: 12, color: "#6b7280", marginTop: 4 },
    questionText: {
      fontSize: 16,
      lineHeight: 1.8,
      color: "#1a1a2e",
      marginBottom: 20,
      padding: 16,
      background: "#f8fafc",
      borderRadius: 8,
      border: "1.5px solid #e2e8f0",
    },
    choices: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 },
    choice: {
      padding: "12px 16px",
      borderRadius: 8,
      border: "1.5px solid #e5e7eb",
      fontSize: 14,
      lineHeight: 1.6,
    },
    choiceCorrect: {
      border: "2px solid #16a34a",
      background: "#f0fdf4",
    },
    explanation: {
      padding: 16,
      borderRadius: 8,
      background: "#f0fdf4",
      border: "1.5px solid #bbf7d0",
      marginBottom: 16,
    },
    explanationTitle: { fontSize: 13, fontWeight: 700, color: "#16a34a", marginBottom: 4 },
    explanationText: { fontSize: 14, lineHeight: 1.6, color: "#374151" },
    tags: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 },
    tag: {
      padding: "2px 8px",
      borderRadius: 4,
      background: "#f3f4f6",
      color: "#6b7280",
      fontSize: 11,
    },
    closeBtn: {
      padding: "10px 24px",
      background: "#1a1a2e",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
      marginTop: 16,
    },
  };

  const correctIndex = question.choices?.indexOf(question.correctAnswer);
  const correctLabel = correctIndex >= 0 ? String.fromCharCode(65 + correctIndex) : null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <h3 style={styles.title}>
              ข้อสอบ
              <span style={{ ...styles.badge, background: diffColor.bg, color: diffColor.color }}>
                {question.difficulty || "medium"}
              </span>
              <span style={{ ...styles.badge, background: "#e0f2fe", color: "#0284c7" }}>
                {question.subject || "ทั่วไป"}
              </span>
            </h3>
            <div style={styles.meta}>
              {question.year && `ปี ${question.year}`}
              {question.exam && ` — ${question.exam}`}
              {question.chapter && ` — บทที่ ${question.chapter}`}
              {question.status && ` — สถานะ: ${question.status}`}
            </div>
          </div>
          <button
            style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#6b7280" }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Tags */}
        {question.tags && question.tags.length > 0 && (
          <div style={styles.tags}>
            {question.tags.map((tag, i) => (
              <span key={i} style={styles.tag}>{tag}</span>
            ))}
          </div>
        )}

        {/* Question Text */}
        <div style={styles.questionText}>{question.question}</div>

        {/* Choices */}
        {question.choices && question.choices.length > 0 && (
          <div style={styles.choices}>
            {question.choices.map((choice, i) => {
              const isCorrect = choice === question.correctAnswer;
              const label = String.fromCharCode(65 + i);
              return (
                <div
                  key={i}
                  style={{
                    ...styles.choice,
                    ...(isCorrect ? styles.choiceCorrect : {}),
                  }}
                >
                  <strong>{label}.</strong> {choice}
                  {isCorrect && <span style={{ float: "right", color: "#16a34a", fontWeight: 600 }}>✓</span>}
                </div>
              );
            })}
          </div>
        )}

        {/* Correct Answer Summary */}
        {correctLabel && (
          <div style={{ fontSize: 13, color: "#16a34a", fontWeight: 600, marginBottom: 12 }}>
            เฉลย: ข้อ {correctLabel} — {question.correctAnswer}
          </div>
        )}

        {/* Explanation */}
        {question.explanation && (
          <div style={styles.explanation}>
            <div style={styles.explanationTitle}>📝 คำอธิบาย</div>
            <div style={styles.explanationText}>{question.explanation}</div>
          </div>
        )}

        {/* References */}
        {question.references && (
          <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 16 }}>
            📚 อ้างอิง: {question.references}
          </div>
        )}

        <div style={{ textAlign: "center" }}>
          <button style={styles.closeBtn} onClick={onClose}>
            ปิดตัวอย่าง
          </button>
        </div>
      </div>
    </div>
  );
}