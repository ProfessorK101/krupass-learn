/**
 * ChapterProgressCard
 *
 * Displays progress by chapter in a table format.
 */

export default function ChapterProgressCard({ chapters }) {
  if (!chapters || chapters.length === 0) {
    return null;
  }

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        📖 ความคืบหน้าตามบท
      </h3>

      <div style={{
        overflowX: "auto",
      }}>
        <table style={{
          width: "100%",
          borderCollapse: "collapse",
        }}>
          <thead>
            <tr style={{
              borderBottom: "2px solid #e5e7eb",
            }}>
              <th style={{
                textAlign: "left",
                padding: "10px 8px",
                fontSize: 13,
                fontWeight: 600,
                color: "#6b7280",
              }}>
                วิชา
              </th>
              <th style={{
                textAlign: "left",
                padding: "10px 8px",
                fontSize: 13,
                fontWeight: 600,
                color: "#6b7280",
              }}>
                บท
              </th>
              <th style={{
                textAlign: "center",
                padding: "10px 8px",
                fontSize: 13,
                fontWeight: 600,
                color: "#6b7280",
              }}>
                ความคืบหน้า
              </th>
              <th style={{
                textAlign: "right",
                padding: "10px 8px",
                fontSize: 13,
                fontWeight: 600,
                color: "#6b7280",
              }}>
                %
              </th>
            </tr>
          </thead>
          <tbody>
            {chapters.map((chapter, index) => (
              <tr key={index} style={{
                borderBottom: "1px solid #f3f4f6",
              }}>
                <td style={{
                  padding: "10px 8px",
                  fontSize: 13,
                  color: "#374151",
                }}>
                  {chapter.sectionTitle}
                </td>
                <td style={{
                  padding: "10px 8px",
                  fontSize: 13,
                  color: "#374151",
                }}>
                  {chapter.topicTitle}
                </td>
                <td style={{
                  padding: "10px 8px",
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}>
                    <div style={{
                      flex: 1,
                      height: 6,
                      background: "#e5e7eb",
                      borderRadius: 3,
                      overflow: "hidden",
                    }}>
                      <div style={{
                        height: "100%",
                        width: `${chapter.percentage}%`,
                        background: chapter.percentage >= 80 ? "#10b981" : chapter.percentage >= 50 ? "#f59e0b" : "#2563eb",
                        borderRadius: 3,
                      }} />
                    </div>
                    <span style={{
                      fontSize: 12,
                      color: "#6b7280",
                      minWidth: 60,
                      textAlign: "right",
                    }}>
                      {chapter.completed}/{chapter.total}
                    </span>
                  </div>
                </td>
                <td style={{
                  padding: "10px 8px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: chapter.percentage >= 80 ? "#10b981" : chapter.percentage >= 50 ? "#f59e0b" : "#2563eb",
                  textAlign: "right",
                }}>
                  {chapter.percentage}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}