export default function DefinitionBox({ term, definition, style = {} }) {
  return (
    <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #bbf7d0", maxWidth: 680, ...style }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>📖 คำศัพท์: {term}</div>
      <div style={{ fontSize: 15, lineHeight: 1.8, color: "#1f2937" }}>{definition}</div>
    </div>
  );
}