"use client";

/**
 * QuestionEditor
 *
 * Full question editor for creating and editing questions.
 */
import { useState } from "react";
import questionAdminService from "../../../services/QuestionAdminService.js";

const EMPTY_CHOICES = ["", "", "", ""];

export default function QuestionEditor({ question, subjects, onSave, onCancel }) {
  const isEditing = !!question;
  const [form, setForm] = useState({
    id: question?.id || "",
    subject: question?.subject || "",
    chapter: question?.chapter || "",
    lesson: question?.lesson || "",
    difficulty: question?.difficulty || "medium",
    year: question?.year || "",
    exam: question?.exam || "",
    tags: question?.tags?.join(", ") || "",
    question: question?.question || "",
    choices: question?.choices?.length ? [...question.choices] : [...EMPTY_CHOICES],
    correctAnswer: question?.correctAnswer ?? question?.correct_answer ?? "",
    explanation: question?.explanation || "",
    references: question?.references || "",
    status: question?.status || "draft",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const updateField = (key, value) => setForm({ ...form, [key]: value });

  const updateChoice = (index, value) => {
    const choices = [...form.choices];
    choices[index] = value;
    setForm({ ...form, choices });
  };

  const addChoice = () => setForm({ ...form, choices: [...form.choices, ""] });

  const removeChoice = (index) => {
    if (form.choices.length <= 2) return;
    const choices = form.choices.filter((_, i) => i !== index);
    setForm({ ...form, choices, correctAnswer: form.correctAnswer === form.choices[index] ? "" : form.correctAnswer });
  };

  const handleSave = async () => {
    if (!form.question.trim()) {
      setError("กรุณากรอกข้อคำถาม");
      return;
    }
    const validChoices = form.choices.filter((c) => c.trim());
    if (validChoices.length < 2) {
      setError("กรุณากรอกตัวเลือกอย่างน้อย 2 ข้อ");
      return;
    }
    if (!form.correctAnswer) {
      setError("กรุณาเลือกคำตอบที่ถูกต้อง");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const data = {
        ...form,
        year: form.year ? parseInt(form.year) : null,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        choices: validChoices,
      };

      if (isEditing) {
        await questionAdminService.updateQuestion(question.id, data);
      } else {
        await questionAdminService.createQuestion(data);
      }
      onSave();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const styles = {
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
      minHeight: 80,
      resize: "vertical",
      lineHeight: 1.6,
    },
    select: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 14,
      fontFamily: "inherit",
      background: "white",
      boxSizing: "border-box",
    },
    formRow: { display: "flex", gap: 12, flexWrap: "wrap" },
    formRowItem: { flex: 1, minWidth: 140 },
    choiceRow: {
      display: "flex",
      gap: 8,
      alignItems: "center",
      marginBottom: 6,
    },
    choiceInput: {
      flex: 1,
      padding: "8px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 14,
      fontFamily: "inherit",
    },
    correctRadio: { cursor: "pointer", width: 20, height: 20 },
    removeBtn: {
      padding: "4px 8px",
      borderRadius: 4,
      border: "none",
      background: "#fef2f2",
      color: "#dc2626",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
    },
    addChoiceBtn: {
      padding: "6px 14px",
      borderRadius: 6,
      border: "1.5px dashed #d1d5db",
      background: "white",
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
      color: "#6b7280",
      marginTop: 4,
    },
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
    correctLabel: { fontSize: 12, color: "#16a34a", fontWeight: 600 },
  };

  return (
    <div style={styles.form}>
      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.formRow}>
        <div style={{ ...styles.formRowItem, flex: 2 }}>
          <label style={styles.label}>ข้อคำถาม *</label>
          <textarea
            style={{ ...styles.textarea, minHeight: 60 }}
            value={form.question}
            onChange={(e) => updateField("question", e.target.value)}
            placeholder="ข้อใดถูกต้องเกี่ยวกับ พ.ร.บ. ระเบียบบริหารราชการแผ่นดิน..."
          />
        </div>
      </div>

      {/* Choices */}
      <div style={styles.formGroup}>
        <label style={styles.label}>ตัวเลือก *</label>
        {form.choices.map((choice, i) => {
          const label = String.fromCharCode(65 + i);
          return (
            <div key={i} style={styles.choiceRow}>
              <input
                type="radio"
                name="correctAnswer"
                style={styles.correctRadio}
                checked={form.correctAnswer === choice}
                onChange={() => updateField("correctAnswer", choice)}
                title="เลือกเป็นคำตอบที่ถูกต้อง"
              />
              <span style={{ fontSize: 14, fontWeight: 600, color: "#374151", minWidth: 20 }}>{label}.</span>
              <input
                style={{
                  ...styles.choiceInput,
                  borderColor: form.correctAnswer === choice ? "#16a34a" : "#d1d5db",
                }}
                value={choice}
                onChange={(e) => updateChoice(i, e.target.value)}
                placeholder={`ตัวเลือก ${label}`}
              />
              {form.correctAnswer === choice && (
                <span style={styles.correctLabel}>✓ ถูกต้อง</span>
              )}
              <button style={styles.removeBtn} onClick={() => removeChoice(i)} title="ลบตัวเลือก">
                ✕
              </button>
            </div>
          );
        })}
        <button style={styles.addChoiceBtn} onClick={addChoice}>
          + เพิ่มตัวเลือก
        </button>
      </div>

      <div style={styles.formRow}>
        <div style={styles.formRowItem}>
          <label style={styles.label}>วิชา</label>
          <select
            style={styles.select}
            value={form.subject}
            onChange={(e) => updateField("subject", e.target.value)}
          >
            <option value="">เลือกวิชา</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        <div style={styles.formRowItem}>
          <label style={styles.label}>ระดับความยาก</label>
          <select
            style={styles.select}
            value={form.difficulty}
            onChange={(e) => updateField("difficulty", e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="expert">Expert</option>
          </select>
        </div>
        <div style={styles.formRowItem}>
          <label style={styles.label}>สถานะ</label>
          <select
            style={styles.select}
            value={form.status}
            onChange={(e) => updateField("status", e.target.value)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div style={styles.formRow}>
        <div style={styles.formRowItem}>
          <label style={styles.label}>ปี (พ.ศ.)</label>
          <input
            style={styles.input}
            type="number"
            value={form.year}
            onChange={(e) => updateField("year", e.target.value)}
            placeholder="2567"
          />
        </div>
        <div style={styles.formRowItem}>
          <label style={styles.label}>ชุดข้อสอบ</label>
          <input
            style={styles.input}
            value={form.exam}
            onChange={(e) => updateField("exam", e.target.value)}
            placeholder="teacher_pro"
          />
        </div>
        <div style={styles.formRowItem}>
          <label style={styles.label}>บทที่</label>
          <input
            style={styles.input}
            value={form.chapter}
            onChange={(e) => updateField("chapter", e.target.value)}
            placeholder="gor3"
          />
        </div>
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>แท็ก (คั่นด้วยเครื่องหมายจุลภาค)</label>
        <input
          style={styles.input}
          value={form.tags}
          onChange={(e) => updateField("tags", e.target.value)}
          placeholder="grammar, vocabulary, กฎหมาย"
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>คำอธิบาย / เฉลย</label>
        <textarea
          style={styles.textarea}
          value={form.explanation}
          onChange={(e) => updateField("explanation", e.target.value)}
          placeholder="อธิบายว่าทำไมข้อนี้ถึงถูก..."
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>เอกสารอ้างอิง</label>
        <input
          style={styles.input}
          value={form.references}
          onChange={(e) => updateField("references", e.target.value)}
          placeholder="พ.ร.บ. ระเบียบบริหารราชการแผ่นดิน พ.ศ. 2534 มาตรา 11"
        />
      </div>

      <div style={styles.formActions}>
        <button style={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {saving ? "กำลังบันทึก..." : isEditing ? "💾 บันทึกการแก้ไข" : "💾 สร้างข้อสอบ"}
        </button>
        <button style={styles.cancelBtn} onClick={onCancel}>
          ยกเลิก
        </button>
      </div>
    </div>
  );
}