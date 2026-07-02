export default function ImportValidation({ validation }) {
  if (!validation || validation.length === 0) return null;

  const invalidItems = validation.filter((item) => !item.valid);
  const warnings = validation.filter((item) => item.warnings.length > 0);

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
    list: { margin: "12px 0 0", paddingLeft: 18, color: "#475569", fontSize: 13 },
    item: { marginBottom: 8 },
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Validation</h3>
      <div style={styles.row}>
        <div style={styles.card}>Invalid items: {invalidItems.length}</div>
        <div style={styles.card}>Items with warnings: {warnings.length}</div>
      </div>

      {invalidItems.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <strong style={{ fontSize: 13, color: "#b91c1c" }}>Invalid rows</strong>
          <ul style={styles.list}>
            {invalidItems.slice(0, 5).map((item) => (
              <li key={item.index} style={styles.item}>
                Row {item.index + 1}: {item.errors.join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}

      {warnings.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <strong style={{ fontSize: 13, color: "#92400e" }}>Warnings</strong>
          <ul style={styles.list}>
            {warnings.slice(0, 5).map((item) => (
              <li key={item.index} style={styles.item}>
                Row {item.index + 1}: {item.warnings.join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
