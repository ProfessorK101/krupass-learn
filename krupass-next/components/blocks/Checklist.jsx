export default function Checklist({ items = [], style = {} }) {
  if (!items || items.length === 0) return null;
  return (
    <div style={{ background: "white", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #e5e7eb", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>📋 ตรวจสอบความเข้าใจ</div>
      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8, fontSize: 15, lineHeight: 1.7, color: "#1f2937" }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>{item.checked ? "✅" : "⬜"}</span>
          <span style={{ textDecoration: item.checked ? "line-through" : "none", opacity: item.checked ? 0.6 : 1 }}>{item.text}</span>
        </div>
      ))}
    </div>
  );
}