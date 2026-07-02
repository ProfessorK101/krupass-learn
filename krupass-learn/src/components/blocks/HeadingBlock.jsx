export default function HeadingBlock({ level = 2, text, style = {} }) {
  const Tag = `h${level}`;
  const sizes = { 2: 18, 3: 16, 4: 15 };
  return (
    <Tag style={{ fontSize: sizes[level] || 16, fontWeight: 700, color: "#1a1a2e", margin: "20px 0 10px", lineHeight: 1.4, ...style }}>
      {text}
    </Tag>
  );
}