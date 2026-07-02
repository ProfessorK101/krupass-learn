/**
 * WeakTopicsCard
 *
 * Displays weakest topics and subjects.
 */

export default function WeakTopicsCard({ weakTopics, weakSubjects }) {
  const hasData = (weakTopics && weakTopics.length > 0) || (weakSubjects && weakSubjects.length > 0);

  if (!hasData) {
    return (
      <div style={{
        background: "white",
        borderRadius: 16,
        padding: "24px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
      }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
          ⚠️ หัวข้อที่ต้องปรับปรุง
        </h3>
        <div style={{
          textAlign: "center",
          padding: "40px 20px",
          color: "#9ca3af",
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎯</div>
          <div style={{ fontSize: 14 }}>ยังไม่มีข้อมูล</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: "white",
      borderRadius: 16,
      padding: "24px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
        ⚠️ หัวข้อที่ต้องปรับปรุง
      </h3>

      {weakSubjects && weakSubjects.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#6b7280",
            marginBottom: 10,
          }}>
            วิชาที่ต้องศึกษาเพิ่ม
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {weakSubjects.map((subject, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  background: "#fef2f2",
                  borderRadius: 8,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e" }}>
                    {subject.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                    ความคืบหน้า {subject.percentage}%
                  </div>
                </div>
                <div style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#dc2626",
                }}>
                  {subject.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {weakTopics && weakTopics.length > 0 && (
        <div>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#6b7280",
            marginBottom: 10,
          }}>
            บทที่ต้องศึกษาเพิ่ม
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {weakTopics.slice(0, 3).map((topic, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  background: "#fffbeb",
                  borderRadius: 8,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e" }}>
                    {topic.topicTitle}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                    {topic.sectionTitle}
                  </div>
                </div>
                <div style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#f59e0b",
                }}>
                  {topic.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}