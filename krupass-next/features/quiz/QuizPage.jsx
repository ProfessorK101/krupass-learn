"use client";

/**
 * QuizPage
 *
 * Main quiz page with mode selection.
 */

import { useState } from "react";
import QuizEngine from "./QuizEngine";
import contentService from "@/lib/services/content";

export default function QuizPage({ onBack, initialConfig }) {
  const [quizStarted, setQuizStarted] = useState(!!initialConfig);
  const [quizConfig, setQuizConfig] = useState(initialConfig || null);
  const sections = contentService.getSubjects();

  const startQuiz = (mode, subjectId, chapterId) => {
    setQuizConfig({ mode, subjectId, chapterId });
    setQuizStarted(true);
  };

  if (quizStarted && quizConfig) {
    return <QuizEngine config={quizConfig} onExit={onBack} />;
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

        <h1 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700, color: "#1a1a2e" }}>
          ระบบข้อสอบ
        </h1>
        <p style={{ margin: "0 0 32px", fontSize: 14, color: "#6b7280" }}>
          เลือกรูปแบบการทดสอบที่ต้องการ
        </p>

        <div style={{ display: "grid", gap: 16 }}>
          {sections.map((section) => (
            <div
              key={section.id}
              style={{
                background: "white",
                borderRadius: 12,
                padding: "20px 24px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 600, color: "#1a1a2e" }}>
                {section.title}
              </h2>

              <div style={{ display: "grid", gap: 8 }}>
                <button
                  onClick={() => startQuiz("subject", section.id, null)}
                  style={{
                    padding: "12px 16px",
                    borderRadius: 8,
                    border: "1.5px solid #e5e7eb",
                    background: "white",
                    cursor: "pointer",
                    textAlign: "left",
                    fontFamily: "inherit",
                    fontSize: 14,
                    color: "#374151",
                  }}
                >
                  📚 ทดสอบทั้งวิชา ({section.topics.length} บท)
                </button>

                {section.topics.map((topic) => (
                  <div key={topic.id} style={{ marginLeft: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#6b7280", marginBottom: 4 }}>
                      {topic.title}
                    </div>
                    <button
                      onClick={() => startQuiz("chapter", section.id, topic.id)}
                      style={{
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: "1.5px solid #e5e7eb",
                        background: "white",
                        cursor: "pointer",
                        textAlign: "left",
                        fontFamily: "inherit",
                        fontSize: 13,
                        color: "#4b5563",
                        width: "100%",
                      }}
                    >
                      📖 ทดสอบบทนี้
                    </button>
                  </div>
                ))}

                <button
                  onClick={() => startQuiz("random", section.id, null)}
                  style={{
                    padding: "12px 16px",
                    borderRadius: 8,
                    border: "1.5px solid #2563eb",
                    background: "#eff6ff",
                    cursor: "pointer",
                    textAlign: "left",
                    fontFamily: "inherit",
                    fontSize: 14,
                    color: "#2563eb",
                    fontWeight: 600,
                  }}
                >
                  🎲 สุ่มข้อสอบ 20 ข้อ
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}