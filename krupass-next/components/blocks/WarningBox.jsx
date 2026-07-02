export default function WarningBox({ text, style = {} }) {
  return (
    <div style={{ background: "#fefce8", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #fef08a", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#ca8a04", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>⚠️ ข้อควรระวัง</div>
      <div style={{ fontSize: 15, lineHeight: 1.8, color: "#1f2937" }}>{text}</div>
    </div>
  );
}