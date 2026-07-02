"use client";

/**
 * ValidationReport
 *
 * Detailed validation report for a single entity (subject, chapter, lesson, or question).
 * Groups errors/warnings by severity level with field-level details.
 *
 * Milestone 12 — Content Validation & Publishing Workflow
 */
import { useState, useEffect, useCallback } from "react";
import validationService, { SEVERITY } from "../../../services/ValidationService.js";

const SEVERITY_COLORS = {
  [SEVERITY.CRITICAL]: { bg: "#fef2f2", border: "#fecaca", text: "#dc2626", label: "Critical" },
  [SEVERITY.HIGH]: { bg: "#fffbeb", border: "#fde68a", text: "#d97706", label: "High" },
  [SEVERITY.MEDIUM]: { bg: "#fefce8", border: "#fef08a", text: "#ca8a04", label: "Medium" },
  [SEVERITY.LOW]: { bg: "#eff6ff", border: "#bfdbfe", text: "#2563eb", label: "Low" },
};

export default function ValidationReport({ type, entityId, title, onBack }) {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await validationService.validateEntity(type, entityId);
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, [type, entityId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const groupedErrors = result ? validationService.groupBySeverity(result.errors) : {};
  const groupedWarnings = result ? validationService.groupBySeverity(result.warnings) : {};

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
    runBtn: {
      padding: "8px 16px",
      background: "#1a1a2e",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
      marginLeft: 8,
    },
    severityGroup: { marginBottom: 20 },
    severityHeader: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginBottom: 10,
    },
    severityBadge: {
      display: "inline-block",
      padding: "3px 10px",
      borderRadius: 12,
      fontSize: 12,
      fontWeight: 600,
    },
    severityCount: { fontSize: 13, color: "#6b7280" },
    item: {
      padding: "12px 14px",
      borderRadius: 8,
      marginBottom: 6,
      border: "1.5px solid",
    },
    itemField: { fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 4 },
    itemMessage: { fontSize: 14, color: "#1a1a2e", lineHeight: 1.5 },
    itemEntity: { fontSize: 12, color: "#9ca3af", marginTop: 4 },
    empty: { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },
    loading: { textAlign: "center", padding: 40, color: "#6b7280", fontSize: 14 },
    error: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: "10px 14px",
      borderRadius: 6,
      marginBottom: 12,
      fontSize: 13,
    },
    validBanner: {
      background: "#f0fdf4",
      border: "1.5px solid #bbf7d0",
      borderRadius: 8,
      padding: "16px 20px",
      textAlign: "center",
      fontSize: 15,
      color: "#16a34a",
      fontWeight: 600,
      marginBottom: 20,
    },
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>กำลังโหลดรายงาน...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>{error}</div>
        <button style={styles.runBtn} onClick={loadReport}>ลองอีกครั้ง</button>
      </div>
    );
  }

  if (!result) {
    return (
      <div style={styles.container}>
        <div style={styles.empty}>ไม่มีข้อมูล</div>
      </div>
    );
  }

  const typeLabel = {
    subject: "วิชา",
    chapter: "บท",
    lesson: "บทเรียน",
    question: "ข้อสอบ",
  }[type] || type;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📋 รายงานการตรวจสอบ: {title || entityId}</h2>
          <div style={styles.subtitle}>
            {typeLabel} — {entityId}
            {result.valid ? " — ✅ ผ่านการตรวจสอบ" : " — ❌ พบข้อผิดพลาด"}
          </div>
        </div>
        <div>
          <button style={styles.backBtn} onClick={onBack}>← กลับ</button>
          <button style={styles.runBtn} onClick={loadReport}>🔄 ตรวจสอบอีกครั้ง</button>
        </div>
      </div>

      {result.valid && result.errors.length === 0 && result.warnings.length === 0 && (
        <div style={styles.validBanner}>
          ✅ {typeLabel} "{title || entityId}" ผ่านการตรวจสอบทั้งหมด ไม่พบข้อผิดพลาด
        </div>
      )}

      {result.valid && result.warnings.length > 0 && (
        <div style={{ ...styles.validBanner, background: "#fffbeb", borderColor: "#fde68a", color: "#d97706" }}>
          ⚠️ {typeLabel} "{title || entityId}" ผ่านการตรวจสอบ แต่มีคำเตือน {result.warnings.length} รายการ
        </div>
      )}

      {/* Errors by severity */}
      {Object.keys(groupedErrors).length > 0 && (
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#dc2626", marginBottom: 12 }}>
            ข้อผิดพลาด ({result.errors.length})
          </h3>
          {Object.entries(groupedErrors).map(([level, items]) => {
            const colors = SEVERITY_COLORS[level] || SEVERITY_COLORS[SEVERITY.MEDIUM];
            return (
              <div key={level} style={styles.severityGroup}>
                <div style={styles.severityHeader}>
                  <span style={{ ...styles.severityBadge, background: colors.bg, color: colors.text }}>
                    {colors.label}
                  </span>
                  <span style={styles.severityCount}>{items.length} รายการ</span>
                </div>
                {items.map((item, i) => (
                  <div key={i} style={{ ...styles.item, borderColor: colors.border, background: colors.bg }}>
                    {item.field && <div style={styles.itemField}>ฟิลด์: {item.field}</div>}
                    <div style={styles.itemMessage}>{item.message}</div>
                    {item.entityId && <div style={styles.itemEntity}>ID: {item.entityId}</div>}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Warnings by severity */}
      {Object.keys(groupedWarnings).length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#d97706", marginBottom: 12 }}>
            คำเตือน ({result.warnings.length})
          </h3>
          {Object.entries(groupedWarnings).map(([level, items]) => {
            const colors = SEVERITY_COLORS[level] || SEVERITY_COLORS[SEVERITY.LOW];
            return (
              <div key={level} style={styles.severityGroup}>
                <div style={styles.severityHeader}>
                  <span style={{ ...styles.severityBadge, background: colors.bg, color: colors.text }}>
                    {colors.label}
                  </span>
                  <span style={styles.severityCount}>{items.length} รายการ</span>
                </div>
                {items.map((item, i) => (
                  <div key={i} style={{ ...styles.item, borderColor: colors.border, background: colors.bg }}>
                    {item.field && <div style={styles.itemField}>ฟิลด์: {item.field}</div>}
                    <div style={styles.itemMessage}>{item.message}</div>
                    {item.entityId && <div style={styles.itemEntity}>ID: {item.entityId}</div>}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {result.errors.length === 0 && result.warnings.length === 0 && !result.valid && (
        <div style={styles.empty}>ไม่พบข้อมูลข้อผิดพลาด</div>
      )}
    </div>
  );
}