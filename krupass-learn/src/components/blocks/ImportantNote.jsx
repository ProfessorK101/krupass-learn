export default function ImportantNote({ text, style = {} }) {
  return (
    <div style={{ background: "#fef2f2", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #fecaca", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#dc2626", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>⚠️ สำคัญ</div>
      <div style={{ fontSize: 15, lineHeight: 1.8, color: "#1f2937" }}>{text}</div>
    </div>
  );
}