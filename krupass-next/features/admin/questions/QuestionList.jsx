"use client";

/**
 * QuestionList
 *
 * Main question management page with list, search, filter, sort, CRUD, and import.
 */
import { useState, useEffect } from "react";
import questionAdminService from "../../../services/QuestionAdminService.js";
import contentService from "../../../services/ContentService.js";
import QuestionToolbar from "./QuestionToolbar.jsx";
import QuestionEditor from "./QuestionEditor.jsx";
import QuestionPreview from "./QuestionPreview.jsx";
import QuestionImport from "./QuestionImport.jsx";

export default function QuestionList({ onStatsUpdate }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [previewQuestion, setPreviewQuestion] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({ field: "created_at", direction: "desc" });
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState(null);

  const subjects = contentService.getSubjects();

  const loadQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const activeFilters = { ...filters };
      if (searchQuery.trim()) activeFilters.search = searchQuery.trim();
      const data = await questionAdminService.getQuestions(activeFilters, sort);
      setQuestions(data);
      const s = await questionAdminService.getStats();
      setStats(s);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => { loadQuestions(); }, [filters, sort]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    // Debounced search
    const timer = setTimeout(() => {
      loadQuestions();
    }, 300);
    return () => clearTimeout(timer);
  };

  const openCreateForm = () => {
    setEditingQuestion(null);
    setShowEditor(true);
    setError(null);
    setSuccessMsg(null);
  };

  const openEditForm = (question) => {
    setEditingQuestion(question);
    setShowEditor(true);
    setError(null);
    setSuccessMsg(null);
  };

  const handleSave = async () => {
    setShowEditor(false);
    setEditingQuestion(null);
    setSuccessMsg(editingQuestion ? "บันทึกการแก้ไขเรียบร้อย" : "สร้างข้อสอบใหม่เรียบร้อย");
    await loadQuestions();
    if (onStatsUpdate) onStatsUpdate();
  };

  const handleDelete = async (question) => {
    if (!window.confirm(`ลบข้อสอบ "${question.question?.substring(0, 50)}..."?`)) return;
    try {
      await questionAdminService.deleteQuestion(question.id);
      setSuccessMsg("ลบข้อสอบเรียบร้อย");
      await loadQuestions();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDuplicate = async (question) => {
    try {
      await questionAdminService.duplicateQuestion(question.id);
      setSuccessMsg("คัดลอกข้อสอบเรียบร้อย");
      await loadQuestions();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`ลบ ${selectedIds.size} ข้อ?`)) return;
    try {
      await questionAdminService.bulkDelete([...selectedIds]);
      setSelectedIds(new Set());
      setSuccessMsg(`ลบ ${selectedIds.size} ข้อเรียบร้อย`);
      await loadQuestions();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBulkStatus = async (status) => {
    if (selectedIds.size === 0) return;
    try {
      await questionAdminService.bulkUpdateStatus([...selectedIds], status);
      setSelectedIds(new Set());
      setSuccessMsg(`อัปเดตสถานะ ${selectedIds.size} ข้อเรียบร้อย`);
      await loadQuestions();
      if (onStatsUpdate) onStatsUpdate();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleSelect = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === questions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(questions.map((q) => q.id)));
    }
  };

  const difficultyBadge = (d) => {
    const map = {
      easy: { bg: "#dcfce7", color: "#16a34a", text: "Easy" },
      medium: { bg: "#fef3c7", color: "#d97706", text: "Medium" },
      hard: { bg: "#fce7f3", color: "#db2777", text: "Hard" },
      expert: { bg: "#f3e8ff", color: "#7c3aed", text: "Expert" },
    };
    return map[d] || map.medium;
  };

  const statusBadge = (s) => {
    const map = {
      published: { bg: "#dcfce7", color: "#16a34a", text: "Published" },
      draft: { bg: "#fef3c7", color: "#d97706", text: "Draft" },
      archived: { bg: "#f3f4f6", color: "#6b7280", text: "Archived" },
    };
    return map[s] || map.draft;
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
      marginBottom: 16,
      flexWrap: "wrap",
      gap: 8,
    },
    title: { fontSize: 18, fontWeight: 700, color: "#1a1a2e", margin: 0 },
    headerActions: { display: "flex", gap: 8, flexWrap: "wrap" },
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
    importBtn: {
      padding: "8px 20px",
      background: "#eff6ff",
      color: "#2563eb",
      border: "1.5px solid #bfdbfe",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    statsRow: {
      display: "flex",
      gap: 16,
      marginBottom: 16,
      flexWrap: "wrap",
    },
    statChip: {
      padding: "4px 12px",
      borderRadius: 6,
      background: "#f3f4f6",
      fontSize: 12,
      color: "#6b7280",
    },
    bulkBar: {
      display: selectedIds.size > 0 ? "flex" : "none",
      gap: 8,
      padding: "10px 16px",
      background: "#f0fdf4",
      borderRadius: 8,
      border: "1.5px solid #bbf7d0",
      marginBottom: 12,
      alignItems: "center",
    },
    bulkText: { fontSize: 13, color: "#16a34a", fontWeight: 600, flex: 1 },
    bulkBtn: {
      padding: "6px 14px",
      borderRadius: 6,
      border: "none",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
    },
    questionItem: {
      padding: "14px 16px",
      borderRadius: 8,
      marginBottom: 6,
      border: "1.5px solid #e5e7eb",
      transition: "all 0.2s",
    },
    questionHeader: {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
    },
    checkbox: { marginTop: 4, cursor: "pointer", width: 18, height: 18 },
    questionContent: { flex: 1, minWidth: 0 },
    questionText: {
      fontSize: 14,
      fontWeight: 600,
      color: "#1a1a2e",
      marginBottom: 4,
      lineHeight: 1.5,
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
    },
    questionMeta: { fontSize: 12, color: "#9ca3af", marginBottom: 6 },
    badge: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 600,
      marginRight: 4,
    },
    actions: { display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" },
    actionBtn: {
      padding: "4px 10px",
      borderRadius: 4,
      border: "none",
      cursor: "pointer",
      fontSize: 11,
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
    empty: { textAlign: "center", padding: 60, color: "#9ca3af", fontSize: 14 },
  };

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>❓ จัดการคลังข้อสอบ</h2>
          {stats && (
            <div style={styles.statsRow}>
              <span style={styles.statChip}>ทั้งหมด {stats.total} ข้อ</span>
              {Object.entries(stats.byDifficulty || {}).map(([k, v]) => (
                <span key={k} style={styles.statChip}>{k}: {v}</span>
              ))}
              {Object.entries(stats.byStatus || {}).map(([k, v]) => (
                <span key={k} style={styles.statChip}>{k}: {v}</span>
              ))}
            </div>
          )}
        </div>
        <div style={styles.headerActions}>
          <button style={styles.importBtn} onClick={() => setShowImport(true)}>
            📥 นำเข้า
          </button>
          <button style={styles.addBtn} onClick={openCreateForm}>
            + เพิ่มข้อสอบ
          </button>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {successMsg && <div style={styles.success}>{successMsg}</div>}

      {/* Import */}
      {showImport && (
        <div style={{ marginBottom: 20 }}>
          <QuestionImport
            onCancel={() => { setShowImport(false); loadQuestions(); }}
          />
        </div>
      )}

      {/* Editor */}
      {showEditor && (
        <QuestionEditor
          question={editingQuestion}
          subjects={subjects}
          onSave={handleSave}
          onCancel={() => { setShowEditor(false); setEditingQuestion(null); }}
        />
      )}

      {/* Toolbar */}
      <QuestionToolbar
        filters={filters}
        onFilterChange={setFilters}
        sort={sort}
        onSortChange={setSort}
        searchQuery={searchQuery}
        onSearchChange={handleSearch}
        subjects={subjects}
        onRefresh={loadQuestions}
      />

      {/* Bulk Actions */}
      <div style={styles.bulkBar}>
        <span style={styles.bulkText}>เลือก {selectedIds.size} รายการ</span>
        <button
          style={{ ...styles.bulkBtn, background: "#fef2f2", color: "#dc2626" }}
          onClick={handleBulkDelete}
        >
          🗑️ ลบ
        </button>
        <button
          style={{ ...styles.bulkBtn, background: "#f0fdf4", color: "#16a34a" }}
          onClick={() => handleBulkStatus("published")}
        >
          📢 เผยแพร่
        </button>
        <button
          style={{ ...styles.bulkBtn, background: "#fef3c7", color: "#d97706" }}
          onClick={() => handleBulkStatus("draft")}
        >
          📝 Draft
        </button>
      </div>

      {/* Question List */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#6b7280", fontSize: 14 }}>กำลังโหลด...</div>
      ) : questions.length === 0 ? (
        <div style={styles.empty}>
          ยังไม่มีข้อสอบ
          <br />
          <span style={{ fontSize: 12 }}>คลิก "+ เพิ่มข้อสอบ" หรือ "📥 นำเข้า" เพื่อเริ่มต้น</span>
        </div>
      ) : (
        <>
          {/* Select All */}
          <div style={{ padding: "4px 0", marginBottom: 4 }}>
            <label style={{ fontSize: 13, color: "#6b7280", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={selectedIds.size === questions.length && questions.length > 0} onChange={toggleSelectAll} />
              เลือกทั้งหมด ({questions.length} รายการ)
            </label>
          </div>

          {questions.map((q) => {
            const dBadge = difficultyBadge(q.difficulty);
            const sBadge = statusBadge(q.status);
            return (
              <div key={q.id} style={styles.questionItem}>
                <div style={styles.questionHeader}>
                  <input
                    type="checkbox"
                    style={styles.checkbox}
                    checked={selectedIds.has(q.id)}
                    onChange={() => toggleSelect(q.id)}
                  />
                  <div style={styles.questionContent}>
                    <div style={styles.questionText}>{q.question}</div>
                    <div style={styles.questionMeta}>
                      <span style={{ ...styles.badge, background: dBadge.bg, color: dBadge.color }}>{dBadge.text}</span>
                      <span style={{ ...styles.badge, background: sBadge.bg, color: sBadge.color }}>{sBadge.text}</span>
                      {q.subject && <span style={{ ...styles.badge, background: "#e0f2fe", color: "#0284c7" }}>{q.subject}</span>}
                      {q.year && <span style={{ ...styles.badge, background: "#f3f4f6", color: "#6b7280" }}>ปี {q.year}</span>}
                      {q.choices?.length > 0 && <span style={{ ...styles.badge, background: "#f3f4f6", color: "#6b7280" }}>{q.choices.length} ตัวเลือก</span>}
                    </div>
                    <div style={styles.actions}>
                      <button
                        style={{ ...styles.actionBtn, background: "#f0fdf4", color: "#16a34a" }}
                        onClick={() => setPreviewQuestion(q)}
                      >
                        👁️ ดู
                      </button>
                      <button
                        style={{ ...styles.actionBtn, background: "#eff6ff", color: "#2563eb" }}
                        onClick={() => openEditForm(q)}
                      >
                        ✏️ แก้ไข
                      </button>
                      <button
                        style={{ ...styles.actionBtn, background: "#f3e8ff", color: "#7c3aed" }}
                        onClick={() => handleDuplicate(q)}
                      >
                        📋 คัดลอก
                      </button>
                      <button
                        style={{ ...styles.actionBtn, background: "#fef2f2", color: "#dc2626" }}
                        onClick={() => handleDelete(q)}
                      >
                        🗑️ ลบ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* Preview Modal */}
      {previewQuestion && (
        <QuestionPreview
          question={previewQuestion}
          onClose={() => setPreviewQuestion(null)}
        />
      )}
    </div>
  );
}