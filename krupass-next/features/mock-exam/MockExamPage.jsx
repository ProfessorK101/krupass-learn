"use client";

/**
 * MockExamPage
 *
 * Main mock exam page with preset and custom exam options.
 */

import { useState } from "react";
import mockExamService from "@/lib/services/mock-exam";
import MockExamSetup from "./MockExamSetup";
import MockExamEngine from "./MockExamEngine";
import MockExamHistory from "./MockExamHistory";

export default function MockExamPage({ onBack }) {
  const [view, setView] = useState("menu"); // menu, setup, exam, history
  const [currentExam, setCurrentExam] = useState(null);
  const [error, setError] = useState(null);

  const presets = mockExamService.getPresets();

  const handleStartPreset = (presetId) => {
    try {
      setError(null);
      const exam = mockExamService.createPresetExam(presetId);
      setCurrentExam(exam);
      setView("setup");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStartCustom = (config) => {
    try {
      setError(null);
      const exam = mockExamService.createCustomExam(config);
      setCurrentExam(exam);
      setView("setup");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExamStart = () => {
    mockExamService.startExam(currentExam.id);
    setView("exam");
  };

  const handleExamComplete = () => {
    setView("history");
  };

  const handleRetryExam = (examId) => {
    try {
      setError(null);
      const exam = mockExamService.retryExam(examId);
      setCurrentExam(exam);
      setView("setup");
    } catch (err) {
      setError(err.message);
    }
  };

  if (view === "setup" && currentExam) {
    return (
      <MockExamSetup
        exam={currentExam}
        onStart={handleExamStart}
        onBack={() => setView("menu")}
      />
    );
  }

  if (view === "exam" && currentExam) {
    return (
      <MockExamEngine
        exam={currentExam}
        onComplete={handleExamComplete}
        onExit={onBack}
      />
    );
  }

  if (view === "history") {
    return (
      <MockExamHistory
        onBack={() => setView("menu")}
        onRetry={handleRetryExam}
      />
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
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

        <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, color: "#1a1a2e" }}>
          🎯 สนามสอบจำลอง
        </h1>
        <p style={{ margin: "0 0 32px", fontSize: 14, color: "#6b7280" }}>
          ทดสอบตัวเองในสภาพจริงก่อนสอบ
        </p>

        {error && (
          <div style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 8,
            padding: "12px 16px",
            marginBottom: 20,
            color: "#dc2626",
            fontSize: 14,
          }}>
            {error}
          </div>
        )}

        {/* Preset Exams */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 600, color: "#1a1a2e" }}>
            📝 แบบทดสอบสำเร็จรูป
          </h2>
          <div style={{ display: "grid", gap: 12 }}>
            {presets.map((preset) => (
              <div
                key={preset.id}
                style={{
                  background: "white",
                  borderRadius: 12,
                  padding: "20px 24px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
                    {preset.name}
                  </h3>
                  <p style={{ margin: "0 0 8px", fontSize: 13, color: "#6b7280" }}>
                    {preset.description}
                  </p>
                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#9ca3af" }}>
                    <span>📊 {preset.questionCount} ข้อ</span>
                    <span>⏱️ {preset.duration} นาที</span>
                  </div>
                </div>
                <button
                  onClick={() => handleStartPreset(preset.id)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: "#2563eb",
                    color: "white",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  เริ่มสอบ
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Exam */}
        <div>
          <h2 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 600, color: "#1a1a2e" }}>
            ⚙️ สร้างแบบทดสอบเอง
          </h2>
          <MockExamSetup
            isCustom={true}
            onStart={handleStartCustom}
            onBack={() => {}}
          />
        </div>

        {/* History Button */}
        <div style={{ marginTop: 32, textAlign: "center" }}>
          <button
            onClick={() => setView("history")}
            style={{
              padding: "12px 24px",
              borderRadius: 8,
              border: "1.5px solid #e5e7eb",
              background: "white",
              color: "#374151",
              fontSize: 14,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            📊 ประวัติการสอบ
          </button>
        </div>
      </div>
    </div>
  );
}