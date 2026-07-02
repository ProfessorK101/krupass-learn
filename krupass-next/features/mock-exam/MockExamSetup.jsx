"use client";

/**
 * MockExamSetup
 *
 * Exam setup component for both preset and custom exams.
 */

import { useState } from "react";
import questionBankService from "@/lib/services/question-bank";

export default function MockExamSetup({ exam, onStart, onBack, isCustom = false }) {
  const [config, setConfig] = useState({
    subjects: [],
    chapters: [],
    questionCount: 20,
    difficulty: "",
    years: [],
    randomize: true,
    duration: 30,
  });

  const availableSubjects = questionBankService.getAllSubjects();
  const availableChapters = questionBankService.getAllChapters();
  const availableYears = questionBankService.getAllYears();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isCustom) {
      onStart(config);
    } else {
      onStart();
    }
  };

  const handleSubjectChange = (subject) => {
    const newSubjects = config.subjects.includes(subject)
      ? config.subjects.filter((s) => s !== subject)
      : [...config.subjects, subject];
    setConfig({ ...config, subjects: newSubjects });
  };

  const handleChapterChange = (chapter) => {
    const newChapters = config.chapters.includes(chapter)
      ? config.chapters.filter((c) => c !== chapter)
      : [...config.chapters, chapter];
    setConfig({ ...config, chapters: newChapters });
  };

  const handleYearChange = (year) => {
    const newYears = config.years.includes(year)
      ? config.years.filter((y) => y !== year)
      : [...config.years, year];
    setConfig({ ...config, years: newYears });
  };

  const questionCount = exam?.questions?.length || 0;
  const duration = exam?.duration || 30;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            color: "#2563eb",
            fontSize: 14,
            cursor: "pointer",
            marginBottom: 20,
            fontFamily: "inherit",
          }}
        >
          ← กลับ
        </button>

        <div style={{
          background: "white",
          borderRadius: 16,
          padding: "24px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
        }}>
          <h2 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 700, color: "#1a1a2e" }}>
            {isCustom ? "⚙️ ตั้งค่าการสอบ" : "📋 ตรวจสอบการสอบ"}
          </h2>

          {!isCustom && (
            <div style={{
              background: "#f9fafb",
              padding: "16px",
              borderRadius: 8,
              marginBottom: 20,
            }}>
              <div style={{ display: "grid", gap: 8, fontSize: 14 }}>
                <div>
                  <span style={{ color: "#6b7280" }}>ประเภท: </span>
                  <span style={{ fontWeight: 600, color: "#1a1a2e" }}>{exam?.preset}</span>
                </div>
                <div>
                  <span style={{ color: "#6b7280" }}>จำนวนข้อ: </span>
                  <span style={{ fontWeight: 600, color: "#1a1a2e" }}>{questionCount} ข้อ</span>
                </div>
                <div>
                  <span style={{ color: "#6b7280" }}>เวลาสอบ: </span>
                  <span style={{ fontWeight: 600, color: "#1a1a2e" }}>{duration} นาที</span>
                </div>
              </div>
            </div>
          )}

          {isCustom && (
            <form onSubmit={handleSubmit}>
              {/* Subjects */}
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 8,
                }}>
                  วิชา
                </label>
                <div style={{ display: "grid", gap: 8 }}>
                  {availableSubjects.map((subject) => (
                    <label
                      key={subject}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 12px",
                        background: "#f9fafb",
                        borderRadius: 6,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={config.subjects.includes(subject)}
                        onChange={() => handleSubjectChange(subject)}
                        style={{ width: 16, height: 16 }}
                      />
                      <span style={{ fontSize: 14, color: "#374151" }}>{subject}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Chapters */}
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 8,
                }}>
                  บท
                </label>
                <div style={{ display: "grid", gap: 8, maxHeight: 200, overflowY: "auto" }}>
                  {availableChapters.map((chapter) => (
                    <label
                      key={chapter}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 12px",
                        background: "#f9fafb",
                        borderRadius: 6,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={config.chapters.includes(chapter)}
                        onChange={() => handleChapterChange(chapter)}
                        style={{ width: 16, height: 16 }}
                      />
                      <span style={{ fontSize: 14, color: "#374151" }}>{chapter}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Question Count */}
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 8,
                }}>
                  จำนวนข้อ: {config.questionCount}
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="10"
                  value={config.questionCount}
                  onChange={(e) => setConfig({ ...config, questionCount: parseInt(e.target.value) })}
                  style={{ width: "100%" }}
                />
              </div>

              {/* Duration */}
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 8,
                }}>
                  เวลาสอบ (นาที): {config.duration}
                </label>
                <input
                  type="range"
                  min="10"
                  max="180"
                  step="10"
                  value={config.duration}
                  onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
                  style={{ width: "100%" }}
                />
              </div>

              {/* Difficulty */}
              <div style={{ marginBottom: 20 }}>
                <label style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 8,
                }}>
                  ระดับความยาก
                </label>
                <select
                  value={config.difficulty}
                  onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: 6,
                    border: "1px solid #e5e7eb",
                    fontSize: 14,
                    fontFamily: "inherit",
                  }}
                >
                  <option value="">ทั้งหมด</option>
                  <option value="easy">ง่าย</option>
                  <option value="medium">กลาง</option>
                  <option value="hard">ยาก</option>
                </select>
              </div>

              {/* Years */}
              <div style={{ marginBottom: 24 }}>
                <label style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#374151",
                  marginBottom: 8,
                }}>
                  ปีข้อสอบ
                </label>
                <div style={{ display: "grid", gap: 8, maxHeight: 150, overflowY: "auto" }}>
                  {availableYears.map((year) => (
                    <label
                      key={year}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 12px",
                        background: "#f9fafb",
                        borderRadius: 6,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={config.years.includes(year)}
                        onChange={() => handleYearChange(year)}
                        style={{ width: 16, height: 16 }}
                      />
                      <span style={{ fontSize: 14, color: "#374151" }}>{year}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Randomize */}
              <div style={{ marginBottom: 24 }}>
                <label style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                }}>
                  <input
                    type="checkbox"
                    checked={config.randomize}
                    onChange={(e) => setConfig({ ...config, randomize: e.target.checked })}
                    style={{ width: 16, height: 16 }}
                  />
                  <span style={{ fontSize: 14, color: "#374151" }}>สุ่มลำดับคำถาม</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={config.subjects.length === 0 && config.chapters.length === 0}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 8,
                  border: "none",
                  background: config.subjects.length === 0 && config.chapters.length === 0 ? "#9ca3af" : "#2563eb",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: config.subjects.length === 0 && config.chapters.length === 0 ? "not-allowed" : "pointer",
                  fontFamily: "inherit",
                }}
              >
                สร้างแบบทดสอบ
              </button>
            </form>
          )}

          {!isCustom && (
            <button
              onClick={onStart}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 8,
                border: "none",
                background: "#10b981",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              เริ่มสอบ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}