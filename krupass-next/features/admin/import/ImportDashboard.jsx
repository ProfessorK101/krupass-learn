"use client";

/**
 * ImportDashboard
 *
 * Main admin import screen for questions, lessons, chapters, and subjects.
 */
import { useState, useEffect, useRef } from "react";
import importService from "../../../services/ImportService.js";
import ImportPreview from "./ImportPreview.jsx";
import ImportValidation from "./ImportValidation.jsx";
import ImportHistory from "./ImportHistory.jsx";

const TARGETS = [
  { value: "questions", label: "Questions" },
  { value: "lessons", label: "Lessons" },
  { value: "chapters", label: "Chapters" },
  { value: "subjects", label: "Subjects" },
];

const FORMATS = [
  { value: "json", label: "JSON" },
  { value: "csv", label: "CSV" },
  { value: "markdown", label: "Markdown" },
];

const MODES = [
  { value: "merge", label: "Merge" },
  { value: "replace", label: "Replace" },
  { value: "skip", label: "Skip Existing" },
];

export default function ImportDashboard({ onBack }) {
  const [target, setTarget] = useState("questions");
  const [format, setFormat] = useState("json");
  const [mode, setMode] = useState("merge");
  const [rawInput, setRawInput] = useState("");
  const [result, setResult] = useState(null);
  const [validation, setValidation] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const textAreaRef = useRef(null);

  useEffect(() => {
    setHistory(importService.getHistory());
  }, []);

  const handleParse = async () => {
    setError(null);
    setValidation(null);
    setResult(null);

    try {
      const items = importService.parseInput(rawInput, format);
      const validationResult = await importService.validateItems(items, target);
      const summary = {
        total: validationResult.length,
        valid: validationResult.filter((item) => item.valid).length,
        invalid: validationResult.filter((item) => !item.valid).length,
        warnings: validationResult.reduce((acc, item) => acc + item.warnings.length, 0),
        duplicates: validationResult.filter((item) => item.duplicateId || item.duplicateItem).length,
      };
      setValidation({ summary, rows: validationResult });
    } catch (err) {
      setError(err.message || "Unable to parse input");
    }
  };

  const handleImport = async () => {
    setError(null);
    if (!rawInput.trim()) {
      setError("Please add import data first.");
      return;
    }
    setLoading(true);
    try {
      const items = importService.parseInput(rawInput, format);
      const importResult = await importService.importItems(items, target, mode, format);
      setResult(importResult);
      setValidation({ summary: importResult.summary, rows: importResult.validation });
      setHistory(importService.getHistory());
    } catch (err) {
      setError(err.message || "Import failed");
    }
    setLoading(false);
  };

  const styles = {
    container: {
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      minHeight: "100vh",
      background: "#f3f4f6",
      padding: 24,
    },
    card: {
      background: "white",
      borderRadius: 16,
      boxShadow: "0 2px 12px rgba(15,23,42,.08)",
      padding: 24,
      maxWidth: 1200,
      margin: "0 auto",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      flexWrap: "wrap",
      marginBottom: 24,
    },
    title: { fontSize: 24, fontWeight: 700, margin: 0, color: "#111827" },
    label: { fontSize: 13, color: "#4b5563", marginBottom: 6 },
    select: {
      padding: "10px 14px",
      borderRadius: 10,
      border: "1px solid #d1d5db",
      fontSize: 14,
      minWidth: 160,
      background: "white",
    },
    textarea: {
      width: "100%",
      minHeight: 260,
      borderRadius: 16,
      border: "1px solid #e5e7eb",
      padding: 16,
      fontSize: 14,
      fontFamily: "monospace",
      resize: "vertical",
      boxSizing: "border-box",
      marginBottom: 16,
    },
    row: { display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16 },
    button: {
      padding: "12px 24px",
      borderRadius: 12,
      border: "none",
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
      fontWeight: 600,
    },
    primaryButton: {
      background: "#0f172a",
      color: "white",
    },
    secondaryButton: {
      background: "#e5e7eb",
      color: "#111827",
    },
    error: {
      background: "#fee2e2",
      color: "#991b1b",
      borderRadius: 12,
      padding: 14,
      marginBottom: 16,
      fontSize: 14,
    },
    statsRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 16 },
    statCard: {
      background: "#f8fafc",
      borderRadius: 12,
      padding: 16,
      minHeight: 90,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      fontSize: 14,
      color: "#111827",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Bulk Import & Validation Engine</h1>
            <p style={{ margin: "6px 0 0", color: "#4b5563" }}>
              รองรับการนำเข้าข้อมูล Subjects, Chapters, Lessons, Questions ด้วย JSON/CSV/Markdown พร้อมตรวจสอบความถูกต้องและบันทึกประวัติ
            </p>
          </div>
          <button style={{ ...styles.button, ...styles.secondaryButton }} onClick={onBack}>
            ← กลับไปหน้า Admin
          </button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.row}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={styles.label}>Target</label>
            <select value={target} onChange={(e) => setTarget(e.target.value)} style={styles.select}>
              {TARGETS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={styles.label}>Format</label>
            <select value={format} onChange={(e) => setFormat(e.target.value)} style={styles.select}>
              {FORMATS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={styles.label}>Import Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value)} style={styles.select}>
              {MODES.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
        </div>

        <textarea
          ref={textAreaRef}
          style={styles.textarea}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="วาง JSON, CSV หรือ Markdown ที่นี่..."
        />

        <div style={styles.row}>
          <button style={{ ...styles.button, ...styles.primaryButton }} onClick={handleParse}>
            ตรวจสอบก่อนนำเข้า
          </button>
          <button style={{ ...styles.button, ...styles.secondaryButton }} onClick={handleImport} disabled={loading}>
            {loading ? "กำลังนำเข้า..." : "นำเข้าทันที"}
          </button>
          <button
            style={{ ...styles.button, ...styles.secondaryButton }}
            onClick={() => {
              setRawInput("");
              setValidation(null);
              setResult(null);
            }}
          >
            ล้างข้อมูล
          </button>
        </div>

        {validation && <ImportPreview summary={validation.summary} />}
        {validation && <ImportValidation validation={validation.rows} />}
        {result && (
          <div style={styles.statsRow}>
            <div style={styles.statCard}>Imported: {result.summary.imported}</div>
            <div style={styles.statCard}>Updated: {result.summary.updated}</div>
            <div style={styles.statCard}>Skipped: {result.summary.skipped}</div>
            <div style={styles.statCard}>Failed: {result.summary.failed}</div>
            <div style={styles.statCard}>Invalid: {result.summary.invalid}</div>
          </div>
        )}

        <ImportHistory history={history} />
      </div>
    </div>
  );
}
