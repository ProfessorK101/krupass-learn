export default function ImportHistory({ history }) {
  if (!history || history.length === 0) return null;

  const styles = {
    container: {
      background: "#ffffff",
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    },
    title: { fontSize: 16, fontWeight: 700, margin: "0 0 10px" },
    item: {
      borderBottom: "1px solid #e5e7eb",
      paddingBottom: 12,
      marginBottom: 12,
    },
    label: { fontSize: 13, color: "#475569", marginBottom: 4 },
    badge: {
      display: "inline-block",
      padding: "4px 10px",
      borderRadius: 999,
      fontSize: 12,
      background: "#f3f4f6",
      color: "#5651a2",
      marginRight: 8,
    },
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Import History</h3>
      {history.slice(0, 8).map((entry) => (
        <div key={entry.id} style={styles.item}>
          <div style={styles.label}>
            {new Date(entry.createdAt).toLocaleString()} — {entry.target} — {entry.mode}
          </div>
          <div>
            <span style={styles.badge}>Imported: {entry.summary.imported}</span>
            <span style={styles.badge}>Updated: {entry.summary.updated}</span>
            <span style={styles.badge}>Skipped: {entry.summary.skipped}</span>
            <span style={styles.badge}>Failed: {entry.summary.failed}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
