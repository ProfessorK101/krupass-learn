export default function ImportQuestions({ target }) {
  const styles = {
    container: {
      background: "#ffffff",
      borderRadius: 12,
      padding: 16,
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      marginBottom: 16,
    },
    title: { fontSize: 16, fontWeight: 700, margin: "0 0 10px" },
    label: { fontSize: 13, color: "#475569", margin: "6px 0" },
    code: {
      background: "#f8fafc",
      borderRadius: 8,
      padding: 12,
      fontSize: 12,
      lineHeight: 1.6,
      overflowX: "auto",
    },
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Import Questions</h3>
      <p style={styles.label}>
        เป้าหมายสำหรับการนำเข้าสำหรับหัวข้อ Question: Questions
      </p>
      <p style={styles.label}>ฟิลด์ที่จำเป็น:</p>
      <ul style={{ margin: "4px 0 8px 18px", color: "#475569", fontSize: 13 }}>
        <li>id</li>
        <li>subjectId</li>
        <li>chapterId</li>
        <li>lessonId</li>
        <li>question</li>
        <li>choices</li>
        <li>correctAnswer</li>
      </ul>
      <div style={styles.code}>
        <code>{`[
  {
    "id": "q_001",
    "subjectId": "gor",
    "chapterId": "gor1",
    "lessonId": "g1s1",
    "difficulty": "easy",
    "year": 2567,
    "exam": "teacher_pro",
    "tags": ["grammar", "vocabulary"],
    "question": "ข้อใดต่อไปนี้ถูกต้อง?",
    "choices": ["A", "B", "C", "D"],
    "correctAnswer": "A",
    "explanation": "คำอธิบาย...",
    "references": "พ.ร.บ. ...",
    "status": "draft"
  }
]`}</code>
      </div>
    </div>
  );
}
