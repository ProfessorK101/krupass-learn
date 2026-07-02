export default function ParagraphBlock({ text, style = {} }) {
  if (!text) return null;
  return (
    <div style={{ fontSize: 16, lineHeight: 1.9, color: "#1f2937", marginBottom: 14, letterSpacing: 0.3, whiteSpace: "pre-wrap", wordBreak: "break-word", ...style }}>
      {text}
    </div>
  );
}