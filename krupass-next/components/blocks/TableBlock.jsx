export default function TableBlock({ headers = [], rows = [], style = {} }) {
  if (!headers || headers.length === 0) return null;
  return (
    <div style={{ overflowX: "auto", marginBottom: 14, maxWidth: 680, ...style }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, lineHeight: 1.7 }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{ textAlign: "left", padding: "8px 12px", borderBottom: "2px solid #e5e7eb", fontWeight: 700, color: "#1a1a2e", background: "#f9fafb", whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci} style={{ padding: "8px 12px", borderBottom: "1.5px solid #e5e7eb", color: "#1f2937" }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}