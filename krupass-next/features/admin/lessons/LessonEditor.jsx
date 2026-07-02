"use client";

/**
 * LessonEditor
 *
 * Full lesson editor with content management for all difficulty levels.
 * Supports create, edit, preview, publish, and delete operations.
 */
import { useState, useEffect } from "react";
import adminService from "../../../services/AdminService.js";
import validationService from "../../../services/ValidationService.js";

export default function LessonEditor({ chapter, lesson, isEditing, onStatsUpdate }) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingLesson, setEditingLesson] = useState(lesson || null);
  const [showForm, setShowForm] = useState(!lesson && isEditing);
  const [previewLesson, setPreviewLesson] = useState(null);
  const [form, setForm] = useState({
    id: "",
    title: "",
    quick: "",
    easy: "",
    medium: "",
    hard: "",
    tip: "",
    status: "draft",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const loadLessons = async () => {
    setLoading(true);
    try {
      const data = await adminService.getLessons(chapter.id);
      setLessons(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => { loadLessons(); }, []);

  const openCreateForm = () => {
    setEditingLesson(null);
    setForm({ id: "", title: "", quick: "", easy: "", medium: "", hard: "", tip: "", status: "draft" });
    setShowForm(true);
    setPreviewLesson(null);
    setError(null);
    setSuccessMsg(null);
  };

  const openEditForm = (lessonItem) => {
    setEditingLesson(lessonItem);
    setForm({
      id: lessonItem.id,
      title: lessonItem.title,
      quick: lessonItem.quick || "",
      easy: lessonItem.easy || "",
      medium: lessonItem.medium || "",
      hard: lessonItem.hard || "",
      tip: lessonItem.tip || "",
      status: lessonItem.status || "published",
    });
    setShowForm(true);
    setPreviewLesson(null);
    setError(null);
    setSuccessMsg(null);
  };

  const handleSave = async () => {
    if (!form.id.trim() || !form.title.trim()) {
      setError("กรุณากรอก ID และชื่อบทเรียน");
      return;
    }
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const data = {
        ...form,
        chapter_id: chapter.id,
        chapterId: chapter.id,
      };
      if (editingLesson) {
        await adminService.updateLesson(editingLesson.id, data);
        setSuccessMsg("บันทึกการแก้ไขเรียบร้อย");
      } else {
        await adminService.createLesson(data);
        setSuccessMsg("สร้างบทเรียนใหม่เรียบร้อย");
      }
      setShowForm(false);
      setEditingLesson(null);
      await loadLessons();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const handlePublish = async (lessonItem) => {
    try {
      // Run validation first
      const result = validationService.validateLesson(lessonItem);
      const criticalErrors = result.errors.filter((e) => e.level === "Critical");
      if (criticalErrors.length > 0) {
        setError(`ไม่สามารถเผยแพร่ได้ — พบ Critical error ${criticalErrors.length} รายการ (กรุณาใช้ระบบตรวจสอบ & เผยแพร่)`);
        return;
      }
      await adminService.publishLesson(lessonItem.id);
      setSuccessMsg(`เผยแพร่ "${lessonItem.title}" เรียบร้อย`);
      await loadLessons();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (lessonItem) => {
    if (!window.confirm(`ลบบทเรียน "${lessonItem.title}" (${lessonItem.id})?`)) return;
    try {
      await adminService.deleteLesson(lessonItem.id);
      setSuccessMsg(`ลบ "${lessonItem.title}" เรียบร้อย`);
      await loadLessons();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePreview = (lessonItem) => {
    setPreviewLesson(lessonItem);
  };

  const closePreview = () => {
    setPreviewLesson(null);
  };

  const statusBadge = (status) => {
    if (status === "published") return { bg: "#dcfce7", color: "#16a34a", text: "เผยแพร่" };
    if (status === "draft") return { bg: "#fef3c7", color: "#d97706", text: "ร่าง" };
    return { bg: "#f3f4f6", color: "#6b7280", text: status };
  };

  const styles = {
    card: {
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
    subTitle: { fontSize: 13, color: "#6b7280", marginTop: 2 },
    addBtn: {
      padding: "8px 20px",
      background: "#1a1a2e",
      color: "white",
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    lessonItem: {
      padding: "14px 16px",
      borderRadius: 8,
      marginBottom: 8,
      border: "1.5px solid #e5e7eb",
      transition: "all 0.2s",
    },
    lessonHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    lessonInfo: { display: "flex", alignItems: "center", gap: 12, flex: 1 },
    lessonTitle: { fontSize: 15, fontWeight: 600, color: "#1a1a2e" },
    lessonId: { fontSize: 12, color: "#9ca3af" },
    badge: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
      marginLeft: 8,
    },
    actionBtn: {
      padding: "6px 12px",
      borderRadius: 6,
      border: "none",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
      marginLeft: 6,
    },
    form: {
      background: "#f9fafb",
      borderRadius: 8,
      padding: 20,
      marginBottom: 20,
      border: "1.5px solid #e5e7eb",
    },
    formGroup: { marginBottom: 12 },
    label: { display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 4 },
    input: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 14,
      fontFamily: "inherit",
      boxSizing: "border-box",
    },
    textarea: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 14,
      fontFamily: "inherit",
      boxSizing: "border-box",
      minHeight: 100,
      resize: "vertical",
      lineHeight: 1.6,
    },
    formRow: { display: "flex", gap: 12 },
    formActions: { display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" },
    saveBtn: {
      padding: "10px 24px",
      background: "#16a34a",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    cancelBtn: {
      padding: "10px 24px",
      background: "#e5e7eb",
      color: "#374151",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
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
    empty: { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },
    // Preview styles
    previewOverlay: {
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    previewModal: {
      background: "white",
      borderRadius: 12,
      padding: 32,
      maxWidth: 700,
      width: "90%",
      maxHeight: "80vh",
      overflow: "auto",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
    },
    previewTitle: { fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 16 },
    previewSection: {
      marginBottom: 20,
      padding: 16,
      borderRadius: 8,
      border: "1.5px solid #e5e7eb",
    },
    previewSectionTitle: { fontSize: 13, fontWeight: 700, color: "#6b7280", marginBottom: 8, textTransform: "uppercase" },
    previewContent: { fontSize: 14, lineHeight: 1.8, color: "#374151", whiteSpace: "pre-wrap" },
    diffLabel: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 700,
      marginBottom: 8,
    },
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: 40, color: "#6b7280", fontSize: 14 }}>กำลังโหลด...</div>;
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📝 จัดการบทเรียน — {chapter.title}</h2>
          <div style={styles.subTitle}>{chapter.id}</div>
        </div>
        <button style={styles.addBtn} onClick={openCreateForm}>+ เพิ่มบทเรียน</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {successMsg && <div style={styles.success}>{successMsg}</div>}

      {/* Create/Edit Form */}
      {showForm && (
        <div style={styles.form}>
          <div style={styles.formRow}>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>ID (เช่น "g3s1", "k5s2")</label>
              <input
                style={styles.input}
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="g3s1"
                disabled={!!editingLesson}
              />
            </div>
            <div style={{ ...styles.formGroup, flex: 2 }}>
              <label style={styles.label}>ชื่อบทเรียน</label>
              <input
                style={styles.input}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="พ.ร.บ. ระเบียบบริหารราชการแผ่นดิน พ.ศ. 2534"
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              <span style={{ ...styles.diffLabel, background: "#e0f2fe", color: "#0284c7" }}>QUICK</span>
              — เนื้อหาสั้น จำง่าย (1-2 ประโยค)
            </label>
            <textarea
              style={{ ...styles.textarea, minHeight: 60 }}
              value={form.quick}
              onChange={(e) => setForm({ ...form, quick: e.target.value })}
              placeholder="กฎหมายนี้ตอบว่า 'ราชการไทยแบ่งยังไง?'"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              <span style={{ ...styles.diffLabel, background: "#dcfce7", color: "#16a34a" }}>EASY</span>
              — เนื้อหาพื้นฐาน อ่านเข้าใจง่าย
            </label>
            <textarea
              style={styles.textarea}
              value={form.easy}
              onChange={(e) => setForm({ ...form, easy: e.target.value })}
              placeholder="ราชการไทยแบ่งเป็น 3 ส่วน..."
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              <span style={{ ...styles.diffLabel, background: "#fef3c7", color: "#d97706" }}>MEDIUM</span>
              — เนื้อหาเชิงลึก มาตราสำคัญ
            </label>
            <textarea
              style={styles.textarea}
              value={form.medium}
              onChange={(e) => setForm({ ...form, medium: e.target.value })}
              placeholder="มาตราสำคัญที่ออกสอบบ่อย..."
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              <span style={{ ...styles.diffLabel, background: "#fce7f3", color: "#db2777" }}>HARD</span>
              — จุดสับสน ข้อควรระวัง
            </label>
            <textarea
              style={styles.textarea}
              value={form.hard}
              onChange={(e) => setForm({ ...form, hard: e.target.value })}
              placeholder="จุดสับสนที่ออกสอบบ่อย..."
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              <span style={{ ...styles.diffLabel, background: "#f3e8ff", color: "#7c3aed" }}>TIP</span>
              — เทคนิคการจำ
            </label>
            <textarea
              style={{ ...styles.textarea, minHeight: 60 }}
              value={form.tip}
              onChange={(e) => setForm({ ...form, tip: e.target.value })}
              placeholder="จำประโยคเดียวได้ทุกอย่าง..."
            />
          </div>

          <div style={styles.formActions}>
            <button style={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? "กำลังบันทึก..." : editingLesson ? "💾 บันทึกการแก้ไข" : "💾 สร้างบทเรียน"}
            </button>
            <button style={styles.cancelBtn} onClick={() => { setShowForm(false); setEditingLesson(null); setError(null); setSuccessMsg(null); }}>
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {/* Lesson List */}
      {lessons.length === 0 ? (
        <div style={styles.empty}>ยังไม่มีบทเรียน — คลิก "+ เพิ่มบทเรียน" เพื่อเริ่มต้น</div>
      ) : (
        lessons.map((lessonItem) => {
          const badge = statusBadge(lessonItem.status);
          return (
            <div key={lessonItem.id} style={styles.lessonItem}>
              <div style={styles.lessonHeader}>
                <div style={styles.lessonInfo}>
                  <div>
                    <div style={styles.lessonTitle}>
                      {lessonItem.title}
                      <span style={{ ...styles.badge, background: badge.bg, color: badge.color }}>{badge.text}</span>
                    </div>
                    <div style={styles.lessonId}>
                      {lessonItem.id} — v{lessonItem.version || 1}
                      {lessonItem.updated_at && ` — อัปเดตล่าสุด: ${new Date(lessonItem.updated_at).toLocaleDateString("th-TH")}`}
                    </div>
                  </div>
                </div>
                <div>
                  <button
                    style={{ ...styles.actionBtn, background: "#f0fdf4", color: "#16a34a" }}
                    onClick={() => handlePreview(lessonItem)}
                  >
                    👁️ ดูตัวอย่าง
                  </button>
                  <button
                    style={{ ...styles.actionBtn, background: "#eff6ff", color: "#2563eb" }}
                    onClick={() => openEditForm(lessonItem)}
                  >
                    ✏️ แก้ไข
                  </button>
                  {lessonItem.status !== "published" && (
                    <button
                      style={{ ...styles.actionBtn, background: "#f0fdf4", color: "#16a34a" }}
                      onClick={() => handlePublish(lessonItem)}
                    >
                      📢 เผยแพร่
                    </button>
                  )}
                  <button
                    style={{ ...styles.actionBtn, background: "#fef2f2", color: "#dc2626" }}
                    onClick={() => handleDelete(lessonItem)}
                  >
                    🗑️ ลบ
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Preview Modal */}
      {previewLesson && (
        <div style={styles.previewOverlay} onClick={closePreview}>
          <div style={styles.previewModal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={styles.previewTitle}>👁️ ตัวอย่าง: {previewLesson.title}</h3>
              <button
                style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#6b7280" }}
                onClick={closePreview}
              >
                ✕
              </button>
            </div>

            {previewLesson.quick && (
              <div style={{ ...styles.previewSection, borderLeft: "4px solid #0284c7" }}>
                <div style={{ ...styles.diffLabel, background: "#e0f2fe", color: "#0284c7" }}>QUICK</div>
                <div style={styles.previewContent}>{previewLesson.quick}</div>
              </div>
            )}

            {previewLesson.easy && (
              <div style={{ ...styles.previewSection, borderLeft: "4px solid #16a34a" }}>
                <div style={{ ...styles.diffLabel, background: "#dcfce7", color: "#16a34a" }}>EASY</div>
                <div style={styles.previewContent}>{previewLesson.easy}</div>
              </div>
            )}

            {previewLesson.medium && (
              <div style={{ ...styles.previewSection, borderLeft: "4px solid #d97706" }}>
                <div style={{ ...styles.diffLabel, background: "#fef3c7", color: "#d97706" }}>MEDIUM</div>
                <div style={styles.previewContent}>{previewLesson.medium}</div>
              </div>
            )}

            {previewLesson.hard && (
              <div style={{ ...styles.previewSection, borderLeft: "4px solid #db2777" }}>
                <div style={{ ...styles.diffLabel, background: "#fce7f3", color: "#db2777" }}>HARD</div>
                <div style={styles.previewContent}>{previewLesson.hard}</div>
              </div>
            )}

            {previewLesson.tip && (
              <div style={{ ...styles.previewSection, borderLeft: "4px solid #7c3aed", background: "#faf5ff" }}>
                <div style={{ ...styles.diffLabel, background: "#f3e8ff", color: "#7c3aed" }}>TIP</div>
                <div style={styles.previewContent}>{previewLesson.tip}</div>
              </div>
            )}

            <div style={{ marginTop: 16, textAlign: "center" }}>
              <button
                style={{
                  padding: "10px 24px",
                  background: "#1a1a2e",
                  color: "white",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontSize: 14,
                  fontFamily: "inherit",
                }}
                onClick={closePreview}
              >
                ปิดตัวอย่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}