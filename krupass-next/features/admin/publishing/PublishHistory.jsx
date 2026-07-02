"use client";

/**
 * PublishHistory
 *
 * Displays the publishing history/audit trail.
 * Columns: Item type, Entity ID, Title, Version, Reviewer, Publish Date, Status, Validation Summary
 * Sortable by date, filterable by type and status.
 *
 * Milestone 12 — Content Validation & Publishing Workflow
 */
import { useState, useMemo } from "react";

export default function PublishHistory({ history, onBack }) {
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortAsc, setSortAsc] = useState(false);

  const filteredHistory = useMemo(() => {
    let items = [...history];

    if (filterType !== "all") {
      items = items.filter((item) => item.type === filterType);
    }
    if (filterStatus !== "all") {
      items = items.filter((item) => item.status === filterStatus);
    }

    items.sort((a, b) => {
      const dateA = new Date(a.publishDate).getTime();
      const dateB = new Date(b.publishDate).getTime();
      return sortAsc ? dateA - dateB : dateB - dateA;
    });

    return items;
  }, [history, filterType, filterStatus, sortAsc]);

  const getStatusColor = (status) => {
    switch (status) {
      case "published": return { bg: "#dcfce7", color: "#16a34a" };
      case "archived": return { bg: "#f3f4f6", color: "#6b7280" };
      default: return { bg: "#fef3c7", color: "#d97706" };
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case "lesson": return "บทเรียน";
      case "subject": return "วิชา";
      case "chapter": return "บท";
      case "question": return "ข้อสอบ";
      default: return type;
    }
  };

  const styles = {
    container: {
      background: "white",
      borderRadius: 12,
      padding: 24,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
    title: { fontSize: 18, fontWeight: 700, color: "#1a1a2e", margin: 0 },
    subtitle: { fontSize: 13, color: "#6b7280", marginTop: 2 },
    backBtn: {
      padding: "8px 16px",
      background: "#e5e7eb",
      color: "#374151",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
    },
    filters: {
      display: "flex",
      gap: 12,
      marginBottom: 16,
      alignItems: "center",
    },
    filterLabel: { fontSize: 13, fontWeight: 600, color: "#374151" },
    select: {
      padding: "8px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 13,
      fontFamily: "inherit",
    },
    sortBtn: {
      padding: "8px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      background: "white",
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: 13,
    },
    th: {
      textAlign: "left",
      padding: "10px 12px",
      borderBottom: "2px solid #e5e7eb",
      color: "#6b7280",
      fontWeight: 600,
      fontSize: 12,
      whiteSpace: "nowrap",
    },
    td: {
      padding: "10px 12px",
      borderBottom: "1.5px solid #e5e7eb",
      color: "#1a1a2e",
    },
    statusBadge: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
    },
    validationSummary: {
      display: "inline-flex",
      gap: 4,
      alignItems: "center",
      fontSize: 12,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: "50%",
      display: "inline-block",
    },
    empty: { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },
    statsRow: {
      display: "flex",
      gap: 16,
      marginBottom: 16,
      padding: "12px 16px",
      background: "#f9fafb",
      borderRadius: 8,
      fontSize: 13,
      color: "#6b7280",
    },
    statItem: { display: "flex", gap: 4, alignItems: "center" },
    statValue: { fontWeight: 700, color: "#1a1a2e" },
  };

  const stats = useMemo(() => {
    return {
      total: history.length,
      published: history.filter((h) => h.status === "published").length,
      archived: history.filter((h) => h.status === "archived").length,
      lessons: history.filter((h) => h.type === "lesson").length,
    };
  }, [history]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📜 ประวัติการเผยแพร่</h2>
          <div style={styles.subtitle}>Publish History — {history.length} รายการ</div>
        </div>
        <button style={styles.backBtn} onClick={onBack}>← กลับ</button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        <div style={styles.statItem}>
          ทั้งหมด: <span style={styles.statValue}>{stats.total}</span>
        </div>
        <div style={styles.statItem}>
          เผยแพร่: <span style={{ ...styles.statValue, color: "#16a34a" }}>{stats.published}</span>
        </div>
        <div style={styles.statItem}>
          เก็บเข้าคลัง: <span style={{ ...styles.statValue, color: "#6b7280" }}>{stats.archived}</span>
        </div>
        <div style={styles.statItem}>
          บทเรียน: <span style={styles.statValue}>{stats.lessons}</span>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <span style={styles.filterLabel}>ประเภท:</span>
        <select style={styles.select} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">ทั้งหมด</option>
          <option value="lesson">บทเรียน</option>
          <option value="subject">วิชา</option>
          <option value="chapter">บท</option>
          <option value="question">ข้อสอบ</option>
        </select>

        <span style={styles.filterLabel}>สถานะ:</span>
        <select style={styles.select} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">ทั้งหมด</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>

        <button style={styles.sortBtn} onClick={() => setSortAsc(!sortAsc)}>
          📅 {sortAsc ? "เก่าสุด → ใหม่สุด" : "ใหม่สุด → เก่าสุด"}
        </button>
      </div>

      {/* Table */}
      {filteredHistory.length === 0 ? (
        <div style={styles.empty}>
          {history.length === 0
            ? "ยังไม่มีประวัติการเผยแพร่"
            : "ไม่พบรายการที่ตรงกับตัวกรอง"}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>ประเภท</th>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>ชื่อ</th>
                <th style={styles.th}>Version</th>
                <th style={styles.th}>ผู้ตรวจสอบ</th>
                <th style={styles.th}>วันที่</th>
                <th style={styles.th}>สถานะ</th>
                <th style={styles.th}>ผลตรวจสอบ</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item, i) => {
                const statusColor = getStatusColor(item.status);
                const vs = item.validationSummary || {};
                return (
                  <tr key={item.id || i}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={styles.td}>{getTypeLabel(item.type)}</td>
                    <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 12 }}>{item.entityId}</td>
                    <td style={styles.td}>{item.title}</td>
                    <td style={styles.td}>v{item.version || 1}</td>
                    <td style={styles.td}>{item.reviewer || "-"}</td>
                    <td style={{ ...styles.td, whiteSpace: "nowrap" }}>
                      {new Date(item.publishDate).toLocaleDateString("th-TH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.statusBadge, background: statusColor.bg, color: statusColor.color }}>
                        {item.status === "published" ? "Published" : "Archived"}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.validationSummary}>
                        {vs.critical > 0 && (
                          <span style={{ color: "#dc2626" }}>
                            <span style={{ ...styles.dot, background: "#dc2626" }} /> {vs.critical} C
                          </span>
                        )}
                        {vs.errors > 0 && (
                          <span style={{ color: "#d97706" }}>
                            <span style={{ ...styles.dot, background: "#d97706" }} /> {vs.errors} E
                          </span>
                        )}
                        {vs.warnings > 0 && (
                          <span style={{ color: "#ca8a04" }}>
                            <span style={{ ...styles.dot, background: "#ca8a04" }} /> {vs.warnings} W
                          </span>
                        )}
                        {!vs.critical && !vs.errors && !vs.warnings && (
                          <span style={{ color: "#16a34a" }}>✅ Clean</span>
                        )}
                      </div>
                    </td>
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