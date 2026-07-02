"use client";

/**
 * ValidationDashboard
 *
 * Shows validation status for all content (subjects, chapters, lessons, questions).
 * Color-coded badges, severity summary, and drill-down to detailed reports.
 *
 * Milestone 12 — Content Validation & Publishing Workflow
 */
import { useState, useEffect, useCallback } from "react";
import validationService from "../../../services/ValidationService.js";
import ValidationReport from "./ValidationReport.jsx";

export default function ValidationDashboard() {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  const runValidation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await validationService.validateAll();
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    runValidation();
  }, [runValidation]);

  const handleBackFromReport = useCallback(() => {
    setSelectedReport(null);
  }, []);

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
    runBtn: {
      padding: "10px 24px",
      background: "#1a1a2e",
      color: "white",
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    summaryGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
      gap: 12,
      marginBottom: 24,
    },
    summaryCard: {
      padding: "14px",
      borderRadius: 8,
      textAlign: "center",
      border: "1.5px solid #e5e7eb",
    },
    summaryValue: { fontSize: 24, fontWeight: 700, margin: "4px 0" },
    summaryLabel: { fontSize: 12, color: "#6b7280" },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", marginBottom: 12 },
    entityItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "10px 14px",
      borderRadius: 8,
      marginBottom: 6,
      border: "1.5px solid #e5e7eb",
    },
    entityName: { fontSize: 14, fontWeight: 600, color: "#1a1a2e" },
    entityId: { fontSize: 12, color: "#9ca3af" },
    badge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: "3px 10px",
      borderRadius: 12,
      fontSize: 12,
      fontWeight: 600,
    },
    error: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: "10px 14px",
      borderRadius: 6,
      marginBottom: 12,
      fontSize: 13,
    },
    loading: { textAlign: "center", padding: 40, color: "#6b7280", fontSize: 14 },
    empty: { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },
  };

  if (selectedReport) {
    return (
      <ValidationReport
        type={selectedReport.type}
        entityId={selectedReport.id}
        title={selectedReport.title}
        onBack={handleBackFromReport}
      />
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>กำลังตรวจสอบความถูกต้อง...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>{error}</div>
        <button style={styles.runBtn} onClick={runValidation}>ลองอีกครั้ง</button>
      </div>
    );
  }

  if (!result) {
    return (
      <div style={styles.container}>
        <div style={styles.empty}>ไม่มีข้อมูลการตรวจสอบ</div>
        <button style={styles.runBtn} onClick={runValidation}>ตรวจสอบตอนนี้</button>
      </div>
    );
  }

  const summary = result.summary;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>🔍 ตรวจสอบความถูกต้องของเนื้อหา</h2>
          <div style={styles.subtitle}>
            {result.valid
              ? "✅ เนื้อหาทั้งหมดผ่านการตรวจสอบ — สามารถเผยแพร่ได้"
              : "❌ พบข้อผิดพลาด Critical — ต้องแก้ไขก่อนเผยแพร่"}
          </div>
        </div>
        <button style={styles.runBtn} onClick={runValidation} disabled={loading}>
          {loading ? "กำลังตรวจสอบ..." : "🔄 ตรวจสอบอีกครั้ง"}
        </button>
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <div style={{ ...styles.summaryCard, borderColor: summary.criticalCount > 0 ? "#dc2626" : "#e5e7eb" }}>
          <div style={{ ...styles.summaryValue, color: summary.criticalCount > 0 ? "#dc2626" : "#16a34a" }}>
            {summary.criticalCount}
          </div>
          <div style={styles.summaryLabel}>Critical</div>
        </div>
        <div style={{ ...styles.summaryCard, borderColor: summary.highCount > 0 ? "#d97706" : "#e5e7eb" }}>
          <div style={{ ...styles.summaryValue, color: "#d97706" }}>{summary.highCount}</div>
          <div style={styles.summaryLabel}>High</div>
        </div>
        <div style={{ ...styles.summaryCard, borderColor: summary.mediumCount > 0 ? "#ca8a04" : "#e5e7eb" }}>
          <div style={{ ...styles.summaryValue, color: "#ca8a04" }}>{summary.mediumCount}</div>
          <div style={styles.summaryLabel}>Medium</div>
        </div>
        <div style={{ ...styles.summaryCard, borderColor: summary.lowCount > 0 ? "#2563eb" : "#e5e7eb" }}>
          <div style={{ ...styles.summaryValue, color: "#2563eb" }}>{summary.lowCount}</div>
          <div style={styles.summaryLabel}>Low</div>
        </div>
        <div style={styles.summaryCard}>
          <div style={{ ...styles.summaryValue, color: "#6b7280" }}>{summary.totalErrors}</div>
          <div style={styles.summaryLabel}>Errors</div>
        </div>
        <div style={styles.summaryCard}>
          <div style={{ ...styles.summaryValue, color: "#6b7280" }}>{summary.totalWarnings}</div>
          <div style={styles.summaryLabel}>Warnings</div>
        </div>
      </div>

      {/* Subjects Section */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          วิชา (Subjects) — {result.subjects.errors.length + result.subjects.warnings.length > 0
            ? `${result.subjects.errors.length} errors, ${result.subjects.warnings.length} warnings`
            : "✅ ผ่าน"}
        </div>
        {result.subjects.errors.length === 0 && result.subjects.warnings.length === 0 ? (
          <div style={{ fontSize: 13, color: "#16a34a", padding: "8px 0" }}>✅ วิชาทั้งหมดผ่านการตรวจสอบ</div>
        ) : (
          <div>
            {result.subjects.errors.map((err, i) => (
              <div key={`se-${i}`} style={{ ...styles.entityItem, borderColor: "#fecaca", background: "#fef2f2" }}>
                <div>
                  <div style={styles.entityName}>{err.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{err.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fecaca", color: "#dc2626" }}>{err.level}</span>
              </div>
            ))}
            {result.subjects.warnings.map((warn, i) => (
              <div key={`sw-${i}`} style={{ ...styles.entityItem, borderColor: "#fde68a", background: "#fffbeb" }}>
                <div>
                  <div style={styles.entityName}>{warn.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{warn.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fde68a", color: "#d97706" }}>{warn.level}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chapters Section */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          บท (Chapters) — {result.chapters.errors.length + result.chapters.warnings.length > 0
            ? `${result.chapters.errors.length} errors, ${result.chapters.warnings.length} warnings`
            : "✅ ผ่าน"}
        </div>
        {result.chapters.errors.length === 0 && result.chapters.warnings.length === 0 ? (
          <div style={{ fontSize: 13, color: "#16a34a", padding: "8px 0" }}>✅ บททั้งหมดผ่านการตรวจสอบ</div>
        ) : (
          <div>
            {result.chapters.errors.map((err, i) => (
              <div key={`ce-${i}`} style={{ ...styles.entityItem, borderColor: "#fecaca", background: "#fef2f2" }}>
                <div>
                  <div style={styles.entityName}>{err.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{err.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fecaca", color: "#dc2626" }}>{err.level}</span>
              </div>
            ))}
            {result.chapters.warnings.map((warn, i) => (
              <div key={`cw-${i}`} style={{ ...styles.entityItem, borderColor: "#fde68a", background: "#fffbeb" }}>
                <div>
                  <div style={styles.entityName}>{warn.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{warn.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fde68a", color: "#d97706" }}>{warn.level}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lessons Section */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          บทเรียน (Lessons) — {result.lessons.errors.length + result.lessons.warnings.length > 0
            ? `${result.lessons.errors.length} errors, ${result.lessons.warnings.length} warnings`
            : "✅ ผ่าน"}
        </div>
        {result.lessons.errors.length === 0 && result.lessons.warnings.length === 0 ? (
          <div style={{ fontSize: 13, color: "#16a34a", padding: "8px 0" }}>✅ บทเรียนทั้งหมดผ่านการตรวจสอบ</div>
        ) : (
          <div>
            {result.lessons.errors.map((err, i) => (
              <div key={`le-${i}`} style={{ ...styles.entityItem, borderColor: "#fecaca", background: "#fef2f2" }}>
                <div>
                  <div style={styles.entityName}>{err.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{err.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fecaca", color: "#dc2626" }}>{err.level}</span>
              </div>
            ))}
            {result.lessons.warnings.map((warn, i) => (
              <div key={`lw-${i}`} style={{ ...styles.entityItem, borderColor: "#fde68a", background: "#fffbeb" }}>
                <div>
                  <div style={styles.entityName}>{warn.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{warn.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fde68a", color: "#d97706" }}>{warn.level}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Questions Section */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          ข้อสอบ (Questions) — {result.questions.errors.length + result.questions.warnings.length > 0
            ? `${result.questions.errors.length} errors, ${result.questions.warnings.length} warnings`
            : "✅ ผ่าน"}
        </div>
        {result.questions.errors.length === 0 && result.questions.warnings.length === 0 ? (
          <div style={{ fontSize: 13, color: "#16a34a", padding: "8px 0" }}>✅ ข้อสอบทั้งหมดผ่านการตรวจสอบ</div>
        ) : (
          <div>
            {result.questions.errors.map((err, i) => (
              <div key={`qe-${i}`} style={{ ...styles.entityItem, borderColor: "#fecaca", background: "#fef2f2" }}>
                <div>
                  <div style={styles.entityName}>{err.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{err.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fecaca", color: "#dc2626" }}>{err.level}</span>
              </div>
            ))}
            {result.questions.warnings.map((warn, i) => (
              <div key={`qw-${i}`} style={{ ...styles.entityItem, borderColor: "#fde68a", background: "#fffbeb" }}>
                <div>
                  <div style={styles.entityName}>{warn.entityId || "N/A"}</div>
                  <div style={styles.entityId}>{warn.message}</div>
                </div>
                <span style={{ ...styles.badge, background: "#fde68a", color: "#d97706" }}>{warn.level}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}