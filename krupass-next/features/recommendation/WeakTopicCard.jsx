"use client";

/**
 * WeakTopicCard
 *
 * Displays topics with lowest completion/score.
 * Color-coded: red (<30%), orange (30-50%), yellow (50-70%), green (>70%)
 * Clickable to navigate to study.
 *
 * Milestone 13 — Adaptive Learning & Recommendation Engine
 */
import { useMemo } from "react";

const THRESHOLDS = [
  { max: 30, color: "#dc2626", bg: "#fef2f2", border: "#fecaca", icon: "🔴", label: "ต้องปรับปรุง" },
  { max: 50, color: "#d97706", bg: "#fffbeb", border: "#fde68a", icon: "🟠", label: "อ่อน" },
  { max: 70, color: "#ca8a04", bg: "#fefce8", border: "#fef08a", icon: "🟡", label: "พอใช้" },
  { max: 100, color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", icon: "🟢", label: "ดี" },
];

function getThreshold(percentage) {
  return THRESHOLDS.find((t) => percentage <= t.max) || THRESHOLDS[THRESHOLDS.length - 1];
}

export default function WeakTopicCard({ weakTopics, weakSubjects, onNavigate }) {
  // Merge weak topics with subject context
  const mergedTopics = useMemo(() => {
    if (!weakTopics || weakTopics.length === 0) return [];

    return weakTopics.map((topic) => {
      const subject = weakSubjects?.find((s) => s.id === topic.sectionId);
      return {
        ...topic,
        subjectTitle: subject?.title || topic.sectionTitle || topic.sectionId,
        subjectPercentage: subject?.percentage || 0,
      };
    });
  }, [weakTopics, weakSubjects]);

  const styles = {
    container: {
      background: "white",
      borderRadius: 12,
      padding: 20,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    title: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 4px 0" },
    subtitle: { fontSize: 12, color: "#6b7280", marginBottom: 16 },
    topicItem: {
      padding: "12px 14px",
      borderRadius: 8,
      marginBottom: 8,
      border: "1.5px solid",
      cursor: "pointer",
      transition: "all 0.2s",
    },
    topicHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    topicTitle: { fontSize: 14, fontWeight: 600, color: "#1a1a2e" },
    percentageBadge: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 12,
      fontSize: 12,
      fontWeight: 700,
    },
    subjectName: { fontSize: 12, color: "#6b7280", marginBottom: 4 },
    progressBar: {
      width: "100%",
      height: 6,
      borderRadius: 3,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 3,
      transition: "width 0.3s ease",
    },
    actionBtn: {
      marginTop: 8,
      padding: "4px 12px",
      borderRadius: 6,
      border: "none",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
      fontWeight: 600,
    },
    empty: { textAlign: "center", padding: 30, color: "#9ca3af", fontSize: 14 },
    subjectSummary: {
      display: "flex",
      gap: 8,
      flexWrap: "wrap",
      marginBottom: 12,
    },
    subjectChip: {
      padding: "4px 10px",
      borderRadius: 16,
      fontSize: 12,
      fontWeight: 600,
    },
  };

  if (!mergedTopics || mergedTopics.length === 0) {
    return (
      <div style={styles.container}>
        <h3 style={styles.title}>📊 หัวข้อที่ต้องปรับปรุง</h3>
        <div style={styles.empty}>ยังไม่มีข้อมูล — เริ่มเรียนเพื่อดูหัวข้อที่ต้องปรับปรุง</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>📊 หัวข้อที่ต้องปรับปรุง</h3>
      <div style={styles.subtitle}>
        หัวข้อที่มีคะแนนต่ำที่สุด — {mergedTopics.length} หัวข้อ
      </div>

      {/* Subject summary chips */}
      {weakSubjects && weakSubjects.length > 0 && (
        <div style={styles.subjectSummary}>
          {weakSubjects.map((subject) => {
            const th = getThreshold(subject.percentage);
            return (
              <span key={subject.id} style={{ ...styles.subjectChip, background: th.bg, color: th.color, border: `1.5px solid ${th.border}` }}>
                {th.icon} {subject.title || subject.id}: {subject.percentage}%
              </span>
            );
          })}
        </div>
      )}

      {/* Weak topics */}
      {mergedTopics.map((topic, i) => {
        const th = getThreshold(topic.percentage);
        return (
          <div
            key={topic.topicId || i}
            style={{ ...styles.topicItem, borderColor: th.border, background: th.bg }}
            onClick={() => {
              if (onNavigate) {
                onNavigate({
                  type: "study",
                  sectionId: topic.sectionId,
                  topicId: topic.topicId,
                });
              }
            }}
          >
            <div style={styles.topicHeader}>
              <div>
                <div style={styles.topicTitle}>{topic.topicTitle}</div>
                <div style={styles.subjectName}>{topic.subjectTitle}</div>
              </div>
              <span style={{ ...styles.percentageBadge, background: th.border, color: th.color }}>
                {topic.percentage}%
              </span>
            </div>
            <div style={{ ...styles.progressBar, background: th.border }}>
              <div style={{ ...styles.progressFill, width: `${topic.percentage}%`, background: th.color }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <span style={{ fontSize: 12, color: th.color }}>{th.icon} {th.label}</span>
              <button
                style={{ ...styles.actionBtn, background: th.color, color: "white" }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onNavigate) {
                    onNavigate({
                      type: "study",
                      sectionId: topic.sectionId,
                      topicId: topic.topicId,
                    });
                  }
                }}
              >
                เรียนต่อ
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}