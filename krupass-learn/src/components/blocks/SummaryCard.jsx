export default function SummaryCard({ items = [], style = {} }) {
  if (!items || items.length === 0) return null;
  return (
    <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #bbf7d0", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>✅ สรุป</div>
      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, fontSize: 15, lineHeight: 1.7, color: "#1f2937" }}>
          <span style={{ color: "#16a34a", flexShrink: 0 }}>•</span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}