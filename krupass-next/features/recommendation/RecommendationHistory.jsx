"use client";

/**
 * RecommendationHistory
 *
 * Table of past recommendations generated.
 * Columns: Date, Type, Action, Priority, Completed?
 * Filterable by type and priority.
 *
 * Milestone 13 — Adaptive Learning & Recommendation Engine
 */
import { useState, useMemo } from "react";

const PRIORITY_COLORS = {
  Critical: { bg: "#fef2f2", color: "#dc2626" },
  High: { bg: "#fffbeb", color: "#d97706" },
  Medium: { bg: "#fefce8", color: "#ca8a04" },
  Low: { bg: "#f0fdf4", color: "#16a34a" },
};

export default function RecommendationHistory({ history, onBack }) {
  const [filterType, setFilterType] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");

  const filteredHistory = useMemo(() => {
    let items = [...history];

    if (filterType !== "all") {
      items = items.filter((item) => item.type === filterType);
    }
    if (filterPriority !== "all") {
      items = items.filter((item) => item.priority === filterPriority);
    }

    return items;
  }, [history, filterType, filterPriority]);

  const styles = {
    container: {
      background: "white",
      borderRadius: 12,
      padding: 20,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    title: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: 0 },
    subtitle: { fontSize: 12, color: "#6b7280", marginTop: 2 },
    backBtn: {
      padding: "6px 14px",
      borderRadius: 6,
      border: "1.5px solid #e5e7eb",
      background: "white",
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
    },
    filters: {
      display: "flex",
      gap: 10,
      marginBottom: 16,
      flexWrap: "wrap",
      alignItems: "center",
    },
    filterLabel: { fontSize: 12, fontWeight: 600, color: "#374151" },
    select: {
      padding: "6px 10px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 12,
      fontFamily: "inherit",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: 13,
    },
    th: {
      textAlign: "left",
      padding: "8px 10px",
      borderBottom: "2px solid #e5e7eb",
      color: "#6b7280",
      fontWeight: 600,
      fontSize: 12,
      whiteSpace: "nowrap",
    },
    td: {
      padding: "8px 10px",
      borderBottom: "1.5px solid #e5e7eb",
      color: "#1a1a2e",
      fontSize: 12,
    },
    priorityBadge: {
      display: "inline-block",
      padding: "2px 6px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
    },
    empty: { textAlign: "center", padding: 30, color: "#9ca3af", fontSize: 14 },
    statsRow: {
      display: "flex",
      gap: 12,
      marginBottom: 12,
      padding: "10px 14px",
      background: "#f9fafb",
      borderRadius: 8,
      fontSize: 12,
      color: "#6b7280",
      flexWrap: "wrap",
    },
    statItem: { display: "flex", gap: 4, alignItems: "center" },
    statValue: { fontWeight: 700, color: "#1a1a2e" },
  };

  const stats = useMemo(() => {
    return {
      total: history.length,
      critical: history.filter((h) => h.priority === "Critical").length,
      high: history.filter((h) => h.priority === "High").length,
      medium: history.filter((h) => h.priority === "Medium").length,
      low: history.filter((h) => h.priority === "Low").length,
    };
  }, [history]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>📜 ประวัติคำแนะนำ</h3>
          <div style={styles.subtitle}>Recommendation History — {history.length} รายการ</div>
        </div>
        <button style={styles.backBtn} onClick={onBack}>← กลับ</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        <div style={styles.statItem}>ทั้งหมด: <span style={styles.statValue}>{stats.total}</span></div>
        <div style={styles.statItem}>Critical: <span style={{ ...styles.statValue, color: "#dc2626" }}>{stats.critical}</span></div>
        <div style={styles.statItem}>High: <span style={{ ...styles.statValue, color: "#d97706" }}>{stats.high}</span></div>
        <div style={styles.statItem}>Medium: <span style={{ ...styles.statValue, color: "#ca8a04" }}>{stats.medium}</span></div>
        <div style={styles.statItem}>Low: <span style={{ ...styles.statValue, color: "#16a34a" }}>{stats.low}</span></div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <span style={styles.filterLabel}>ประเภท:</span>
        <select style={styles.select} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">ทั้งหมด</option>
          <option value="Continue Learning">Continue Learning</option>
          <option value="Review Weak Topics">Review Weak Topics</option>
          <option value="Retry Wrong Questions">Retry Wrong Questions</option>
          <option value="Mock Exam Suggestion">Mock Exam Suggestion</option>
          <option value="Revision Reminder">Revision Reminder</option>
        </select>

        <span style={styles.filterLabel}>ระดับ:</span>
        <select style={styles.select} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="all">ทั้งหมด</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Table */}
      {filteredHistory.length === 0 ? (
        <div style={styles.empty}>
          {history.length === 0 ? "ยังไม่มีประวัติคำแนะนำ" : "ไม่พบรายการที่ตรงกับตัวกรอง"}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>วันที่</th>
                <th style={styles.th}>ประเภท</th>
                <th style={styles.th}>การกระทำ</th>
                <th style={styles.th}>ระดับ</th>
                <th style={styles.th}>รายละเอียด</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item, i) => {
                const pc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.Low;
                return (
                  <tr key={item.id || i}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={{ ...styles.td, whiteSpace: "nowrap" }}>
                      {new Date(item.timestamp).toLocaleDateString("th-TH", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td style={styles.td}>{item.type}</td>
                    <td style={styles.td}>{item.action}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.priorityBadge, background: pc.bg, color: pc.color }}>
                        {item.priority}
                      </span>
                    </td>
                    <td style={styles.td}>{item.reason || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}