export default function ImportPreview({ summary }) {
  if (!summary) return null;

  const styles = {
    container: {
      background: "#ffffff",
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    },
    title: { fontSize: 16, fontWeight: 700, margin: "0 0 10px" },
    row: { display: "flex", gap: 12, flexWrap: "wrap" },
    card: {
      background: "#f8fafc",
      borderRadius: 8,
      padding: 12,
      minWidth: 120,
      flex: "1 1 120px",
      color: "#1f2937",
      fontSize: 13,
    },
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Preview</h3>
      <div style={styles.row}>
        <div style={styles.card}>Total items: {summary.total}</div>
        <div style={styles.card}>Valid items: {summary.valid}</div>
        <div style={styles.card}>Invalid items: {summary.invalid}</div>
        <div style={styles.card}>Warnings: {summary.warnings}</div>
        <div style={styles.card}>Duplicates: {summary.duplicates}</div>
      </div>
    </div>
  );
}
