"use client";

/**
 * DailyPlanCard
 *
 * Shows today's recommended study plan with timed items.
 * Each item has a checkbox for tracking completion.
 *
 * Milestone 13 — Adaptive Learning & Recommendation Engine
 */
import { useState, useMemo } from "react";

const PRIORITY_COLORS = {
  Critical: { bg: "#fef2f2", border: "#fecaca", text: "#dc2626", badge: "🔴" },
  High: { bg: "#fffbeb", border: "#fde68a", text: "#d97706", badge: "🟠" },
  Medium: { bg: "#fefce8", border: "#fef08a", text: "#ca8a04", badge: "🟡" },
  Low: { bg: "#f0fdf4", border: "#bbf7d0", text: "#16a34a", badge: "🟢" },
};

const ACTION_LABELS = {
  study: "📖 เรียน",
  quiz: "📝 แบบทดสอบ",
  "mock-exam": "📋 ข้อสอบจำลอง",
  review: "🔄 ทบทวน",
};

export default function DailyPlanCard({ dailyPlan, onStartAction, onToggleComplete }) {
  const [completedItems, setCompletedItems] = useState(() => {
    try {
      const saved = localStorage.getItem("kp_daily_plan_" + dailyPlan.date);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleItem = (index) => {
    const newCompleted = completedItems.includes(index)
      ? completedItems.filter((i) => i !== index)
      : [...completedItems, index];
    setCompletedItems(newCompleted);
    try {
      localStorage.setItem("kp_daily_plan_" + dailyPlan.date, JSON.stringify(newCompleted));
    } catch (e) {
      console.warn("DailyPlanCard: failed to save", e);
    }
    if (onToggleComplete) onToggleComplete(index, newCompleted.includes(index));
  };

  const progress = useMemo(() => {
    if (!dailyPlan.recommendations || dailyPlan.recommendations.length === 0) return 0;
    return Math.round((completedItems.length / dailyPlan.recommendations.length) * 100);
  }, [completedItems, dailyPlan]);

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
    progressBar: {
      width: "100%",
      height: 8,
      background: "#e5e7eb",
      borderRadius: 4,
      marginBottom: 16,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 4,
      transition: "width 0.3s ease",
      background: "linear-gradient(90deg, #16a34a, #22c55e)",
    },
    item: {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
      padding: "12px 14px",
      borderRadius: 8,
      marginBottom: 8,
      border: "1.5px solid #e5e7eb",
      cursor: "pointer",
      transition: "all 0.2s",
    },
    itemCompleted: {
      opacity: 0.6,
      textDecoration: "line-through",
    },
    checkbox: {
      width: 20,
      height: 20,
      borderRadius: 4,
      border: "2px solid #d1d5db",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      marginTop: 2,
      cursor: "pointer",
      fontSize: 12,
    },
    checkboxChecked: {
      background: "#16a34a",
      border: "2px solid #16a34a",
      color: "white",
    },
    itemContent: { flex: 1 },
    itemTitle: { fontSize: 14, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 },
    itemReason: { fontSize: 12, color: "#6b7280", marginBottom: 4 },
    itemMeta: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" },
    priorityBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 2,
      padding: "1px 6px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
    },
    timeBadge: {
      padding: "1px 6px",
      borderRadius: 4,
      background: "#f3f4f6",
      color: "#6b7280",
      fontSize: 11,
      fontWeight: 600,
    },
    actionBtn: {
      padding: "4px 12px",
      borderRadius: 6,
      border: "none",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
      fontWeight: 600,
      background: "#1a1a2e",
      color: "white",
    },
    empty: { textAlign: "center", padding: 30, color: "#9ca3af", fontSize: 14 },
    summary: {
      display: "flex",
      justifyContent: "space-between",
      padding: "12px 0",
      borderTop: "1.5px solid #e5e7eb",
      marginTop: 12,
      fontSize: 13,
      color: "#6b7280",
    },
  };

  if (!dailyPlan || !dailyPlan.recommendations || dailyPlan.recommendations.length === 0) {
    return (
      <div style={styles.container}>
        <h3 style={styles.title}>📅 แผนการเรียนรู้วันนี้</h3>
        <div style={styles.empty}>ไม่มีคำแนะนำในวันนี้ — อ่านเนื้อหาเพิ่มเติมเพื่อรับคำแนะนำ</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>📅 แผนการเรียนรู้วันนี้</h3>
          <div style={styles.subtitle}>
            {dailyPlan.date} — {dailyPlan.itemCount} รายการ (ประมาณ {dailyPlan.totalMinutes} นาที)
          </div>
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: completedItems.length === dailyPlan.recommendations.length ? "#16a34a" : "#6b7280" }}>
          {completedItems.length}/{dailyPlan.recommendations.length}
        </div>
      </div>

      {/* Progress bar */}
      <div style={styles.progressBar}>
        <div style={{ ...styles.progressFill, width: `${progress}%` }} />
      </div>

      {/* Items */}
      {dailyPlan.recommendations.map((rec, i) => {
        const isCompleted = completedItems.includes(i);
        const colors = PRIORITY_COLORS[rec.priority] || PRIORITY_COLORS.Low;

        return (
          <div
            key={i}
            style={{ ...styles.item, ...(isCompleted ? styles.itemCompleted : {}), borderLeft: `4px solid ${colors.text}` }}
            onClick={() => toggleItem(i)}
          >
            <div style={{ ...styles.checkbox, ...(isCompleted ? styles.checkboxChecked : {}) }}>
              {isCompleted ? "✓" : ""}
            </div>
            <div style={styles.itemContent}>
              <div style={styles.itemTitle}>
                {ACTION_LABELS[rec.action] || rec.action} — {rec.data?.title || rec.data?.preset || rec.type}
              </div>
              <div style={styles.itemReason}>{rec.reason}</div>
              <div style={styles.itemMeta}>
                <span style={{ ...styles.priorityBadge, background: colors.bg, color: colors.text }}>
                  {colors.badge} {rec.priority}
                </span>
                <span style={styles.timeBadge}>⏱ {rec.estimatedMinutes} นาที</span>
                <button
                  style={styles.actionBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onStartAction) onStartAction(rec);
                  }}
                >
                  เริ่มต้น
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* Summary */}
      <div style={styles.summary}>
        <span>✅ เสร็จแล้ว {completedItems.length} รายการ</span>
        <span>⏱ คงเหลือ {dailyPlan.totalMinutes - Math.round(dailyPlan.totalMinutes * (completedItems.length / dailyPlan.recommendations.length))} นาที</span>
      </div>
    </div>
  );
}