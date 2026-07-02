"use client";

import DarkModeToggle from "../shared/DarkModeToggle";

export default function Header({ activePage, onPageChange, onSearchToggle, onLogout }) {
  return (
    <div style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%)", padding: "22px 20px 18px", color: "white", position: "relative" }}>
      <div style={{ position: "absolute", top: 20, right: 20, display: "flex", gap: 8 }}>
        <button
          className="search-toggle-btn"
          onClick={onSearchToggle}
          title="ค้นหา"
          aria-label="ค้นหา"
        >
          🔍
        </button>
        <DarkModeToggle />
        {onLogout && (
          <button
            onClick={onLogout}
            title="ออกจากระบบ"
            aria-label="ออกจากระบบ"
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 6,
              padding: "4px 10px",
              color: "white",
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ออกจากระบบ
          </button>
        )}
      </div>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ fontSize: 10, letterSpacing: 3, opacity: 0.5, marginBottom: 4, textTransform: "uppercase" }}>KRUPASS · LEARN</div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>เตรียมสอบครูผู้ช่วย</h1>
        <p style={{ margin: "4px 0 0", fontSize: 12, opacity: 0.6 }}>ครบทุกภาค · เนื้อหาตรงสอบ · เรียงจากง่ายไปยาก</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          <button
            onClick={() => onPageChange("learn")}
            aria-label="หน้าเรียน"
            style={{
              background: activePage === "learn" ? "#3b82f6" : "rgba(255,255,255,0.08)",
              border: activePage === "learn" ? "1px solid #3b82f6" : "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              padding: "6px 14px",
              color: activePage === "learn" ? "white" : "#93c5fd",
              fontSize: 12,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            📖 บทเรียน
          </button>
          <button
            onClick={() => onPageChange("planner")}
            aria-label="แผนการเรียน"
            style={{
              background: activePage === "planner" ? "#3b82f6" : "rgba(255,255,255,0.08)",
              border: activePage === "planner" ? "1px solid #3b82f6" : "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              padding: "6px 14px",
              color: activePage === "planner" ? "white" : "#93c5fd",
              fontSize: 12,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            📋 แผนการเรียน
          </button>
          <button
            onClick={() => onPageChange("dashboard_analysis")}
            aria-label="วิเคราะห์การเรียนรู้"
            style={{
              background: activePage === "dashboard_analysis" ? "#3b82f6" : "rgba(255,255,255,0.08)",
              border: activePage === "dashboard_analysis" ? "1px solid #3b82f6" : "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              padding: "6px 14px",
              color: activePage === "dashboard_analysis" ? "white" : "#93c5fd",
              fontSize: 12,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            📊 วิเคราะห์การเรียน
          </button>
          <button
            onClick={() => onPageChange("quiz")}
            aria-label="แบบทดสอบ"
            style={{
              background: activePage === "quiz" ? "#3b82f6" : "rgba(255,255,255,0.08)",
              border: activePage === "quiz" ? "1px solid #3b82f6" : "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              padding: "6px 14px",
              color: activePage === "quiz" ? "white" : "#93c5fd",
              fontSize: 12,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            📝 ระบบข้อสอบ
          </button>
          <button
            onClick={() => onPageChange("mock-exam")}
            aria-label="ข้อสอบจำลอง"
            style={{
              background: activePage === "mock-exam" ? "#3b82f6" : "rgba(255,255,255,0.08)",
              border: activePage === "mock-exam" ? "1px solid #3b82f6" : "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              padding: "6px 14px",
              color: activePage === "mock-exam" ? "white" : "#93c5fd",
              fontSize: 12,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            🎯 ข้อสอบจำลอง
          </button>
          <button
            onClick={() => onPageChange("admin")}
            aria-label="จัดการเนื้อหา"
            style={{
              background: activePage === "admin" ? "#f59e0b" : "rgba(255,255,255,0.08)",
              border: activePage === "admin" ? "1px solid #f59e0b" : "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              padding: "6px 14px",
              color: activePage === "admin" ? "white" : "#fbbf24",
              fontSize: 12,
              fontFamily: "inherit",
              cursor: "pointer"
            }}
          >
            ⚙️ จัดการเนื้อหา
          </button>
        </div>
      </div>
    </div>
  );
}