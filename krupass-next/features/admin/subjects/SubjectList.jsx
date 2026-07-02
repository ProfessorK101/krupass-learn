"use client";

/**
 * SubjectList
 *
 * Lists all subjects with create/edit/delete capabilities.
 */
import { useState } from "react";
import adminService from "../../../services/AdminService.js";

export default function SubjectList({ onSelect, onStatsUpdate }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [form, setForm] = useState({ id: "", label: "", fullTitle: "", color: "#333333", bg: "#ffffff" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadSubjects = async () => {
    setLoading(true);
    try {
      const data = await adminService.getSubjects();
      setSubjects(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const openCreateForm = () => {
    setEditingSubject(null);
    setForm({ id: "", label: "", fullTitle: "", color: "#333333", bg: "#ffffff" });
    setShowForm(true);
    setError(null);
  };

  const openEditForm = (subject) => {
    setEditingSubject(subject);
    setForm({
      id: subject.id,
      label: subject.label,
      fullTitle: subject.fullTitle || subject.full_title || "",
      color: subject.color || "#333333",
      bg: subject.bg || "#ffffff",
    });
    setShowForm(true);
    setError(null);
  };

  const handleSave = async () => {
    if (!form.id.trim() || !form.label.trim()) {
      setError("กรุณากรอก ID และชื่อวิชา");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingSubject) {
        await adminService.updateSubject(editingSubject.id, form);
      } else {
        await adminService.createSubject(form);
      }
      setShowForm(false);
      setEditingSubject(null);
      await loadSubjects();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const handleDelete = async (subject) => {
    if (!window.confirm(`ลบวิชา "${subject.label}" (${subject.id})? การกระทำนี้ไม่สามารถย้อนกลับได้`)) return;
    try {
      await adminService.deleteSubject(subject.id);
      await loadSubjects();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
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
    subjectItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 16px",
      borderRadius: 8,
      marginBottom: 8,
      cursor: "pointer",
      transition: "all 0.2s",
      border: "1.5px solid #e5e7eb",
    },
    subjectInfo: { display: "flex", alignItems: "center", gap: 12 },
    subjectIcon: { width: 40, height: 40, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 },
    subjectName: { fontSize: 15, fontWeight: 600, color: "#1a1a2e" },
    subjectId: { fontSize: 12, color: "#9ca3af" },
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
    formRow: { display: "flex", gap: 12 },
    formActions: { display: "flex", gap: 8, marginTop: 16 },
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
    empty: { textAlign: "center", padding: 40, color: "#9ca3af", fontSize: 14 },
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: 40, color: "#6b7280", fontSize: 14 }}>กำลังโหลด...</div>;
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h2 style={styles.title}>📚 จัดการวิชา (Subjects)</h2>
        <button style={styles.addBtn} onClick={openCreateForm}>+ เพิ่มวิชา</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {/* Create/Edit Form */}
      {showForm && (
        <div style={styles.form}>
          <div style={styles.formRow}>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>ID (เช่น "gor", "khor")</label>
              <input
                style={styles.input}
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="gor"
                disabled={!!editingSubject}
              />
            </div>
            <div style={{ ...styles.formGroup, flex: 2 }}>
              <label style={styles.label}>ชื่อย่อ (เช่น "ภาค ก")</label>
              <input
                style={styles.input}
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="ภาค ก"
              />
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>ชื่อเต็ม (เช่น "ความรู้ความสามารถทั่วไป")</label>
            <input
              style={styles.input}
              value={form.fullTitle}
              onChange={(e) => setForm({ ...form, fullTitle: e.target.value })}
              placeholder="ความรู้ความสามารถทั่วไป"
            />
          </div>
          <div style={styles.formRow}>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>สีหลัก</label>
              <input
                style={styles.input}
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="#333333"
              />
            </div>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>สีพื้นหลัง</label>
              <input
                style={styles.input}
                value={form.bg}
                onChange={(e) => setForm({ ...form, bg: e.target.value })}
                placeholder="#ffffff"
              />
            </div>
          </div>
          <div style={styles.formActions}>
            <button style={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? "กำลังบันทึก..." : editingSubject ? "บันทึกการแก้ไข" : "สร้างวิชา"}
            </button>
            <button style={styles.cancelBtn} onClick={() => { setShowForm(false); setEditingSubject(null); setError(null); }}>
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {/* Subject List */}
      {subjects.length === 0 ? (
        <div style={styles.empty}>ยังไม่มีวิชา — คลิก "+ เพิ่มวิชา" เพื่อเริ่มต้น</div>
      ) : (
        subjects.map((subject) => (
          <div
            key={subject.id}
            style={styles.subjectItem}
            onClick={() => onSelect(subject)}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = subject.color || "#333"; e.currentTarget.style.background = (subject.bg || "#f9f9f9"); }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.background = "white"; }}
          >
            <div style={styles.subjectInfo}>
              <div style={{ ...styles.subjectIcon, background: subject.bg || "#f3f4f6", color: subject.color || "#333" }}>
                {subject.icon || "📚"}
              </div>
              <div>
                <div style={styles.subjectName}>{subject.label}</div>
                <div style={styles.subjectId}>{subject.id} — {subject.fullTitle || subject.full_title || ""}</div>
              </div>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
              <button
                style={{ ...styles.actionBtn, background: "#eff6ff", color: "#2563eb" }}
                onClick={() => openEditForm(subject)}
              >
                แก้ไข
              </button>
              <button
                style={{ ...styles.actionBtn, background: "#fef2f2", color: "#dc2626" }}
                onClick={() => handleDelete(subject)}
              >
                ลบ
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}