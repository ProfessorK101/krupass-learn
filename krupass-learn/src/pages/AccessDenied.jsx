/**
 * AccessDenied
 *
 * Page displayed when a non-admin user attempts to access an admin route.
 * Provides a clear message and a button to return home.
 *
 * RC1 Sprint A — Security Hardening
 */
export default function AccessDenied() {
  const handleGoHome = () => {
    window.location.hash = "#/dashboard";
  };

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: 20,
    },
    card: {
      background: "white",
      borderRadius: 16,
      padding: "48px 40px",
      maxWidth: 480,
      width: "100%",
      textAlign: "center",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    },
    icon: { fontSize: 64, marginBottom: 16 },
    title: {
      fontSize: 22,
      fontWeight: 700,
      color: "#dc2626",
      margin: "0 0 8px 0",
    },
    message: {
      fontSize: 15,
      color: "#6b7280",
      lineHeight: 1.6,
      margin: "0 0 24px 0",
    },
    detail: {
      fontSize: 13,
      color: "#9ca3af",
      margin: "0 0 32px 0",
      padding: "12px 16px",
      background: "#f9fafb",
      borderRadius: 8,
      lineHeight: 1.5,
    },
    button: {
      padding: "12px 32px",
      background: "#1a1a2e",
      color: "white",
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 15,
      fontFamily: "inherit",
      fontWeight: 600,
      transition: "all 0.2s",
    },
    buttonHover: {
      background: "#16213e",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>⛔</div>
        <h1 style={styles.title}>ไม่อนุญาต (Access Denied)</h1>
        <p style={styles.message}>
          คุณไม่มีสิทธิ์เข้าถึงหน้านี้
          <br />
          เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเข้าถึงได้
        </p>
        <div style={styles.detail}>
          หากคุณคิดว่านี่เป็นข้อผิดพลาด กรุณาติดต่อผู้ดูแลระบบ
          <br />
          หรือลองเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ
        </div>
        <button
          style={styles.button}
          onClick={handleGoHome}
          aria-label="กลับหน้าแรก"
          onMouseEnter={(e) => { e.target.style.background = "#16213e"; }}
          onMouseLeave={(e) => { e.target.style.background = "#1a1a2e"; }}
        >
          ← กลับหน้าแรก
        </button>
      </div>
    </div>
  );
}