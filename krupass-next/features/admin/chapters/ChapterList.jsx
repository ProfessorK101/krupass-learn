"use client";

/**
 * ChapterList
 *
 * Lists chapters within a subject with create/edit/delete capabilities.
 */
import { useState, useEffect } from "react";
import adminService from "../../../services/AdminService.js";

export default function ChapterList({ subject, onSelect, onStatsUpdate }) {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [form, setForm] = useState({ id: "", title: "", icon: "📖", score: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadChapters = async () => {
    setLoading(true);
    try {
      const data = await adminService.getChapters(subject.id);
      setChapters(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  // Load on mount
  useEffect(() => { loadChapters(); }, []);

  const openCreateForm = () => {
    setEditingChapter(null);
    setForm({ id: "", title: "", icon: "📖", score: 0 });
    setShowForm(true);
    setError(null);
  };

  const openEditForm = (chapter) => {
    setEditingChapter(chapter);
    setForm({
      id: chapter.id,
      title: chapter.title,
      icon: chapter.icon || "📖",
      score: chapter.score || 0,
    });
    setShowForm(true);
    setError(null);
  };

  const handleSave = async () => {
    if (!form.id.trim() || !form.title.trim()) {
      setError("กรุณากรอก ID และชื่อบท");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const data = {
        ...form,
        subject_id: subject.id,
        subjectId: subject.id,
      };
      if (editingChapter) {
        await adminService.updateChapter(editingChapter.id, data);
      } else {
        await adminService.createChapter(data);
      }
      setShowForm(false);
      setEditingChapter(null);
      await loadChapters();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const handleDelete = async (chapter) => {
    if (!window.confirm(`ลบบท "${chapter.title}" (${chapter.id})? บทเรียนในบทนี้จะถูกลบทั้งหมด`)) return;
    try {
      await adminService.deleteChapter(chapter.id);
      await loadChapters();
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
    chapterItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 16px",
      borderRadius: 8,
      marginBottom: 8,
      cursor: "pointer",
      border: "1.5px solid #e5e7eb",
      transition: "all 0.2s",
    },
    chapterInfo: { display: "flex", alignItems: "center", gap: 12 },
    chapterIcon: { fontSize: 24 },
    chapterName: { fontSize: 15, fontWeight: 600, color: "#1a1a2e" },
    chapterId: { fontSize: 12, color: "#9ca3af" },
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
        <div>
          <h2 style={styles.title}>📖 จัดการบท — {subject.label}</h2>
          <div style={styles.subTitle}>{subject.id} — {subject.fullTitle || subject.full_title || ""}</div>
        </div>
        <button style={styles.addBtn} onClick={openCreateForm}>+ เพิ่มบท</button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {/* Create/Edit Form */}
      {showForm && (
        <div style={styles.form}>
          <div style={styles.formRow}>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>ID (เช่น "gor3", "khor5")</label>
              <input
                style={styles.input}
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="gor3"
                disabled={!!editingChapter}
              />
            </div>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>ไอคอน (emoji)</label>
              <input
                style={styles.input}
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                placeholder="📖"
              />
            </div>
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>ชื่อบท</label>
            <input
              style={styles.input}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="ความรู้และลักษณะการเป็นข้าราชการที่ดี"
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>คะแนนเต็ม</label>
            <input
              style={styles.input}
              type="number"
              value={form.score}
              onChange={(e) => setForm({ ...form, score: parseInt(e.target.value) || 0 })}
              placeholder="50"
            />
          </div>
          <div style={styles.formActions}>
            <button style={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? "กำลังบันทึก..." : editingChapter ? "บันทึกการแก้ไข" : "สร้างบท"}
            </button>
            <button style={styles.cancelBtn} onClick={() => { setShowForm(false); setEditingChapter(null); setError(null); }}>
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {/* Chapter List */}
      {chapters.length === 0 ? (
        <div style={styles.empty}>ยังไม่มีบท — คลิก "+ เพิ่มบท" เพื่อเริ่มต้น</div>
      ) : (
        chapters.map((chapter) => (
          <div
            key={chapter.id}
            style={styles.chapterItem}
            onClick={() => onSelect(chapter)}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#1a1a2e"; e.currentTarget.style.background = "#f8fafc"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.background = "white"; }}
          >
            <div style={styles.chapterInfo}>
              <div style={styles.chapterIcon}>{chapter.icon || "📖"}</div>
              <div>
                <div style={styles.chapterName}>{chapter.title}</div>
                <div style={styles.chapterId}>{chapter.id} — คะแนน: {chapter.score || 0}</div>
              </div>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
              <button
                style={{ ...styles.actionBtn, background: "#eff6ff", color: "#2563eb" }}
                onClick={() => openEditForm(chapter)}
              >
                แก้ไข
              </button>
              <button
                style={{ ...styles.actionBtn, background: "#fef2f2", color: "#dc2626" }}
                onClick={() => handleDelete(chapter)}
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