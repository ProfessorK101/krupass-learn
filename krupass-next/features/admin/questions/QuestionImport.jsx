"use client";

/**
 * QuestionImport
 *
 * Bulk import questions from JSON data.
 * Supports paste, file upload, and template download.
 */
import { useState, useRef } from "react";
import questionAdminService from "../../../services/QuestionAdminService.js";

export default function QuestionImport({ onCancel }) {
  const [rawJson, setRawJson] = useState("");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setRawJson(event.target.result);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!rawJson.trim()) {
      setError("กรุณาวาง JSON หรือเลือกไฟล์");
      return;
    }
    setImporting(true);
    setError(null);
    setResult(null);
    try {
      const questions = JSON.parse(rawJson);
      if (!Array.isArray(questions)) {
        throw new Error("JSON ต้องเป็น array ของ questions");
      }
      const importResult = await questionAdminService.importQuestions(questions);
      setResult(importResult);
      if (importResult.success > 0) {
        setRawJson("");
      }
    } catch (err) {
      setError(err.message || "JSON ไม่ถูกต้อง");
    }
    setImporting(false);
  };

  const handleDownloadTemplate = () => {
    const template = [
      {
        question: "ข้อใดถูกต้องเกี่ยวกับ...",
        choices: ["ตัวเลือก A", "ตัวเลือก B", "ตัวเลือก C", "ตัวเลือก D"],
        correctAnswer: "ตัวเลือก A",
        difficulty: "medium",
        subject: "gor",
        chapter: "gor3",
        explanation: "คำอธิบาย...",
        tags: ["tag1", "tag2"],
        year: 2567,
        exam: "teacher_pro",
        status: "draft",
      },
    ];
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "question_template.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const styles = {
    container: {
      background: "white",
      borderRadius: 12,
      padding: 24,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    title: { fontSize: 18, fontWeight: 700, color: "#1a1a2e", margin: 0 },
    subTitle: { fontSize: 13, color: "#6b7280", marginTop: 4, marginBottom: 20 },
    textarea: {
      width: "100%",
      minHeight: 200,
      padding: "12px",
      borderRadius: 8,
      border: "1.5px solid #d1d5db",
      fontSize: 13,
      fontFamily: "monospace",
      boxSizing: "border-box",
      marginBottom: 12,
      lineHeight: 1.5,
    },
    actions: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 },
    importBtn: {
      padding: "10px 24px",
      background: "#16a34a",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    templateBtn: {
      padding: "10px 24px",
      background: "#eff6ff",
      color: "#2563eb",
      border: "1.5px solid #bfdbfe",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    uploadBtn: {
      padding: "10px 24px",
      background: "white",
      color: "#374151",
      border: "1.5px solid #d1d5db",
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
    result: {
      background: "#f0fdf4",
      color: "#16a34a",
      padding: "16px",
      borderRadius: 8,
      border: "1.5px solid #bbf7d0",
      marginBottom: 12,
    },
    resultErrors: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: "12px",
      borderRadius: 6,
      marginTop: 8,
      fontSize: 12,
    },
    fileInput: { display: "none" },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📥 นำเข้าข้อสอบ (JSON)</h2>
      <div style={styles.subTitle}>
        รองรับ JSON array ของ questions — สามารถอัปโหลดไฟล์หรือวาง JSON โดยตรง
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {result && (
        <div style={styles.result}>
          ✅ นำเข้าสำเร็จ {result.success} ข้อ
          {result.errors?.length > 0 && (
            <div style={styles.resultErrors}>
              {result.errors.map((e, i) => (
                <div key={i}>ข้อที่ {e.index}: {e.error}</div>
              ))}
            </div>
          )}
        </div>
      )}

      <textarea
        style={styles.textarea}
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
        placeholder='[{"question": "ข้อคำถาม...", "choices": ["A", "B", "C", "D"], "correctAnswer": "A", "difficulty": "medium"}]'
      />

      <div style={styles.actions}>
        <button style={styles.importBtn} onClick={handleImport} disabled={importing}>
          {importing ? "กำลังนำเข้า..." : "📥 นำเข้า"}
        </button>
        <button style={styles.uploadBtn} onClick={() => fileInputRef.current?.click()}>
          📁 เลือกไฟล์ JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          style={styles.fileInput}
          onChange={handleFileUpload}
        />
        <button style={styles.templateBtn} onClick={handleDownloadTemplate}>
          📄 ดาวน์โหลด Template
        </button>
        <button style={styles.cancelBtn} onClick={onCancel}>
          ยกเลิก
        </button>
      </div>
    </div>
  );
}