export default function TeacherTip({ text, style = {} }) {
  return (
    <div style={{ background: "#faf5ff", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #e9d5ff", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#7c3aed", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>💡 เทคนิคครู</div>
      <div style={{ fontSize: 15, lineHeight: 1.8, color: "#1f2937" }}>{text}</div>
    </div>
  );
}