export default function ExampleBox({ title = "ตัวอย่าง", content, style = {} }) {
  return (
    <div style={{ background: "#fffbeb", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #fde68a", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#d97706", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>📝 {title}</div>
      <div style={{ fontSize: 15, lineHeight: 1.8, color: "#1f2937", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{content}</div>
    </div>
  );
}