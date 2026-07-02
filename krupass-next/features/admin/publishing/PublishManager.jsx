"use client";

/**
 * PublishManager
 *
 * Manages the 6-stage publishing workflow:
 * Draft → Validation → Review → Approved → Published → Archived
 *
 * Gate logic: Prevents publishing when Critical errors exist.
 * Allows publishing with warnings only.
 * Stores publish history with reviewer, date, version, and validation summary.
 *
 * Milestone 12 — Content Validation & Publishing Workflow
 */
import { useState, useEffect, useCallback } from "react";
import adminService from "../../../services/AdminService.js";
import validationService, { SEVERITY } from "../../../services/ValidationService.js";
import ValidationDashboard from "./ValidationDashboard.jsx";
import PublishHistory from "./PublishHistory.jsx";

const STORAGE_PREFIX = "kp_publish_";

const WORKFLOW_STAGES = [
  { key: "draft", label: "Draft", icon: "📝", color: "#6b7280" },
  { key: "validation", label: "Validation", icon: "🔍", color: "#2563eb" },
  { key: "review", label: "Review", icon: "👁️", color: "#d97706" },
  { key: "approved", label: "Approved", icon: "✅", color: "#16a34a" },
  { key: "published", label: "Published", icon: "📢", color: "#16a34a" },
  { key: "archived", label: "Archived", icon: "📦", color: "#6b7280" },
];

export default function PublishManager() {
  const [activeTab, setActiveTab] = useState("workflow"); // workflow | validation | history
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [publishHistory, setPublishHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [reviewer, setReviewer] = useState("");

  const getHistory = () => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + "history");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getSubjects();
      setSubjects(data);
      setPublishHistory(getHistory());
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveHistory = (entry) => {
    const history = getHistory();
    history.unshift(entry);
    try {
      localStorage.setItem(STORAGE_PREFIX + "history", JSON.stringify(history));
    } catch (e) {
      console.warn("PublishManager: failed to save history", e);
    }
    setPublishHistory(history);
  };

  const handleSubjectSelect = async (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    setSelectedLesson(null);
    setValidationResult(null);
    setError(null);
    try {
      const data = await adminService.getChapters(subject.id);
      setChapters(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChapterSelect = async (chapter) => {
    setSelectedChapter(chapter);
    setSelectedLesson(null);
    setValidationResult(null);
    setError(null);
    try {
      const data = await adminService.getLessons(chapter.id);
      setLessons(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLessonSelect = (lesson) => {
    setSelectedLesson(lesson);
    setValidationResult(null);
    setError(null);
  };

  const handleValidate = async () => {
    if (!selectedLesson) return;
    setError(null);
    setSuccessMsg(null);
    try {
      const result = await validationService.validateEntity("lesson", selectedLesson.id);
      setValidationResult(result);
      if (result.valid) {
        setSuccessMsg("✅ บทเรียนผ่านการตรวจสอบ");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePublish = async () => {
    if (!selectedLesson) return;
    if (!reviewer.trim()) {
      setError("กรุณากรอกชื่อผู้ตรวจสอบ (Reviewer)");
      return;
    }

    setError(null);
    setSuccessMsg(null);

    try {
      // Run validation first
      const result = await validationService.validateEntity("lesson", selectedLesson.id);
      setValidationResult(result);

      // Check for critical errors
      const criticalErrors = result.errors.filter((e) => e.level === SEVERITY.CRITICAL);
      if (criticalErrors.length > 0) {
        setError(`ไม่สามารถเผยแพร่ได้ — พบ Critical error ${criticalErrors.length} รายการ`);
        return;
      }

      // Proceed with publish
      await adminService.publishLesson(selectedLesson.id);

      // Record in publish history
      const entry = {
        id: `pub_${Date.now()}`,
        type: "lesson",
        entityId: selectedLesson.id,
        title: selectedLesson.title,
        version: (selectedLesson.version || 1) + 1,
        reviewer: reviewer.trim(),
        publishDate: new Date().toISOString(),
        status: "published",
        validationSummary: {
          errors: result.errors.length,
          warnings: result.warnings.length,
          critical: criticalErrors.length,
        },
      };
      saveHistory(entry);

      setSuccessMsg(`📢 เผยแพร่ "${selectedLesson.title}" เรียบร้อย`);
      setReviewer("");

      // Reload lessons to get updated status
      if (selectedChapter) {
        const data = await adminService.getLessons(selectedChapter.id);
        setLessons(data);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleArchive = async (lesson) => {
    if (!window.confirm(`เก็บ "${lesson.title}" เข้าคลัง?`)) return;
    try {
      await adminService.updateLesson(lesson.id, { status: "archived" });
      setSuccessMsg(`📦 เก็บ "${lesson.title}" เข้าคลังเรียบร้อย`);

      const entry = {
        id: `arc_${Date.now()}`,
        type: "lesson",
        entityId: lesson.id,
        title: lesson.title,
        version: lesson.version || 1,
        reviewer: reviewer.trim() || "system",
        publishDate: new Date().toISOString(),
        status: "archived",
        validationSummary: { errors: 0, warnings: 0, critical: 0 },
      };
      saveHistory(entry);

      if (selectedChapter) {
        const data = await adminService.getLessons(selectedChapter.id);
        setLessons(data);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const getStageIndex = (status) => {
    return WORKFLOW_STAGES.findIndex((s) => s.key === status);
  };

  const getCurrentStage = (status) => {
    const idx = getStageIndex(status);
    return idx >= 0 ? idx : 0;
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
    tabs: {
      display: "flex",
      gap: 8,
      marginBottom: 20,
      borderBottom: "1.5px solid #e5e7eb",
      paddingBottom: 12,
    },
    tab: {
      padding: "8px 20px",
      borderRadius: 8,
      border: "1.5px solid #e5e7eb",
      background: "white",
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
      color: "#475569",
      fontWeight: 600,
    },
    tabActive: {
      background: "#1a1a2e",
      color: "white",
      border: "1.5px solid #1a1a2e",
    },
    workflowPipeline: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
      padding: "16px 0",
    },
    stage: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 4,
      flex: 1,
    },
    stageDot: {
      width: 36,
      height: 36,
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 16,
      fontWeight: 700,
      border: "2.5px solid",
    },
    stageLabel: { fontSize: 11, fontWeight: 600, textAlign: "center" },
    stageConnector: { flex: 1, height: 2.5, margin: "0 4px", borderRadius: 2 },
    selectorSection: { marginBottom: 20 },
    selectorLabel: { fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 8 },
    selector: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 14,
      fontFamily: "inherit",
      boxSizing: "border-box",
      marginBottom: 8,
    },
    lessonItem: {
      padding: "10px 14px",
      borderRadius: 8,
      marginBottom: 6,
      border: "1.5px solid #e5e7eb",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    lessonItemActive: {
      borderColor: "#1a1a2e",
      background: "#f8fafc",
    },
    lessonTitle: { fontSize: 14, fontWeight: 600, color: "#1a1a2e" },
    lessonMeta: { fontSize: 12, color: "#9ca3af" },
    statusBadge: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
    },
    actionSection: {
      background: "#f9fafb",
      borderRadius: 8,
      padding: 20,
      border: "1.5px solid #e5e7eb",
      marginTop: 16,
    },
    actionTitle: { fontSize: 15, fontWeight: 700, color: "#1a1a2e", marginBottom: 12 },
    input: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 14,
      fontFamily: "inherit",
      boxSizing: "border-box",
      marginBottom: 12,
    },
    btnGroup: { display: "flex", gap: 8, flexWrap: "wrap" },
    primaryBtn: {
      padding: "10px 24px",
      background: "#16a34a",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    secondaryBtn: {
      padding: "10px 24px",
      background: "#2563eb",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    dangerBtn: {
      padding: "10px 24px",
      background: "#dc2626",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    disabledBtn: {
      padding: "10px 24px",
      background: "#d1d5db",
      color: "#9ca3af",
      border: "none",
      borderRadius: 6,
      cursor: "not-allowed",
      fontSize: 14,
      fontFamily: "inherit",
    },
    error: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: "10px 14px",
      borderRadius: 6,
      marginBottom: 12,
      fontSize: 13,
    },
    success: {
      background: "#f0fdf4",
      color: "#16a34a",
      padding: "10px 14px",
      borderRadius: 6,
      marginBottom: 12,
      fontSize: 13,
    },
    validationResult: {
      marginTop: 12,
      padding: 12,
      borderRadius: 6,
      fontSize: 13,
    },
    loading: { textAlign: "center", padding: 40, color: "#6b7280", fontSize: 14 },
    empty: { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },
  };

  if (loading) {
    return <div style={styles.container}><div style={styles.loading}>กำลังโหลด...</div></div>;
  }

  if (activeTab === "validation") {
    return <ValidationDashboard />;
  }

  if (activeTab === "history") {
    return <PublishHistory history={publishHistory} onBack={() => setActiveTab("workflow")} />;
  }

  const currentLesson = selectedLesson;
  const currentStage = currentLesson ? getCurrentStage(currentLesson.status) : 0;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📢 ระบบเผยแพร่เนื้อหา</h2>
          <div style={styles.subtitle}>Publishing Workflow — Draft → Validation → Review → Approved → Published → Archived</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(activeTab === "workflow" ? styles.tabActive : {}) }}
          onClick={() => setActiveTab("workflow")}
        >
          📋 Workflow
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === "validation" ? styles.tabActive : {}) }}
          onClick={() => setActiveTab("validation")}
        >
          🔍 ตรวจสอบ
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === "history" ? styles.tabActive : {}) }}
          onClick={() => setActiveTab("history")}
        >
          📜 ประวัติ
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {successMsg && <div style={styles.success}>{successMsg}</div>}

      {/* Workflow Pipeline Visualization */}
      <div style={styles.workflowPipeline}>
        {WORKFLOW_STAGES.map((stage, i) => {
          const isActive = i <= currentStage;
          const isCurrent = i === currentStage;
          return (
            <div key={stage.key} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div style={styles.stage}>
                <div
                  style={{
                    ...styles.stageDot,
                    borderColor: isActive ? stage.color : "#d1d5db",
                    background: isActive ? stage.color : "white",
                    color: isActive ? "white" : "#9ca3af",
                    boxShadow: isCurrent ? `0 0 0 3px ${stage.color}33` : "none",
                  }}
                >
                  {stage.icon}
                </div>
                <div style={{ ...styles.stageLabel, color: isActive ? stage.color : "#9ca3af" }}>
                  {stage.label}
                </div>
              </div>
              {i < WORKFLOW_STAGES.length - 1 && (
                <div
                  style={{
                    ...styles.stageConnector,
                    background: i < currentStage ? stage.color : "#e5e7eb",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Subject Selector */}
      <div style={styles.selectorSection}>
        <div style={styles.selectorLabel}>เลือกวิชา (Subject)</div>
        <select
          style={styles.selector}
          value={selectedSubject?.id || ""}
          onChange={(e) => {
            const subject = subjects.find((s) => s.id === e.target.value);
            if (subject) handleSubjectSelect(subject);
          }}
        >
          <option value="">-- เลือกวิชา --</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.label} ({s.id})</option>
          ))}
        </select>
      </div>

      {/* Chapter Selector */}
      {selectedSubject && (
        <div style={styles.selectorSection}>
          <div style={styles.selectorLabel}>เลือกบท (Chapter)</div>
          <select
            style={styles.selector}
            value={selectedChapter?.id || ""}
            onChange={(e) => {
              const chapter = chapters.find((c) => c.id === e.target.value);
              if (chapter) handleChapterSelect(chapter);
            }}
          >
            <option value="">-- เลือกบท --</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>{c.title} ({c.id})</option>
            ))}
          </select>
        </div>
      )}

      {/* Lesson List */}
      {selectedChapter && (
        <div style={styles.selectorSection}>
          <div style={styles.selectorLabel}>เลือกบทเรียน (Lesson)</div>
          {lessons.length === 0 ? (
            <div style={styles.empty}>ไม่มีบทเรียนในบทนี้</div>
          ) : (
            lessons.map((lesson) => {
              const isSelected = selectedLesson?.id === lesson.id;
              const badge = {
                draft: { bg: "#fef3c7", color: "#d97706", text: "Draft" },
                validation: { bg: "#dbeafe", color: "#2563eb", text: "Validation" },
                review: { bg: "#fef3c7", color: "#d97706", text: "Review" },
                approved: { bg: "#dcfce7", color: "#16a34a", text: "Approved" },
                published: { bg: "#dcfce7", color: "#16a34a", text: "Published" },
                archived: { bg: "#f3f4f6", color: "#6b7280", text: "Archived" },
              }[lesson.status] || { bg: "#f3f4f6", color: "#6b7280", text: lesson.status };

              return (
                <div
                  key={lesson.id}
                  style={{ ...styles.lessonItem, ...(isSelected ? styles.lessonItemActive : {}) }}
                  onClick={() => handleLessonSelect(lesson)}
                >
                  <div>
                    <div style={styles.lessonTitle}>{lesson.title}</div>
                    <div style={styles.lessonMeta}>
                      {lesson.id} — v{lesson.version || 1}
                    </div>
                  </div>
                  <span style={{ ...styles.statusBadge, background: badge.bg, color: badge.color }}>
                    {badge.text}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Actions for selected lesson */}
      {currentLesson && (
        <div style={styles.actionSection}>
          <div style={styles.actionTitle}>
            จัดการ: {currentLesson.title}
            <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 400, marginLeft: 8 }}>
              (สถานะ: {currentLesson.status})
            </span>
          </div>

          {/* Reviewer input */}
          <input
            style={styles.input}
            placeholder="ชื่อผู้ตรวจสอบ (Reviewer)"
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
          />

          <div style={styles.btnGroup}>
            <button style={styles.secondaryBtn} onClick={handleValidate}>
              🔍 ตรวจสอบ
            </button>
            <button
              style={currentLesson.status === "published" ? styles.disabledBtn : styles.primaryBtn}
              onClick={handlePublish}
              disabled={currentLesson.status === "published"}
            >
              📢 เผยแพร่
            </button>
            <button
              style={currentLesson.status === "archived" ? styles.disabledBtn : styles.dangerBtn}
              onClick={() => handleArchive(currentLesson)}
              disabled={currentLesson.status === "archived"}
            >
              📦 เก็บเข้าคลัง
            </button>
          </div>

          {/* Validation result */}
          {validationResult && (
            <div
              style={{
                ...styles.validationResult,
                background: validationResult.valid ? "#f0fdf4" : "#fef2f2",
                border: `1.5px solid ${validationResult.valid ? "#bbf7d0" : "#fecaca"}`,
                color: validationResult.valid ? "#16a34a" : "#dc2626",
              }}
            >
              <strong>{validationResult.valid ? "✅ ผ่าน" : "❌ ไม่ผ่าน"}</strong>
              <div style={{ marginTop: 4 }}>
                Errors: {validationResult.errors.length} | Warnings: {validationResult.warnings.length}
              </div>
              {validationResult.errors.filter((e) => e.level === SEVERITY.CRITICAL).length > 0 && (
                <div style={{ marginTop: 4, fontWeight: 600 }}>
                  ⛔ พบ Critical error — ไม่สามารถเผยแพร่ได้
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}