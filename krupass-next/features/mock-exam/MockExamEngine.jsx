"use client";

/**
 * MockExamEngine
 *
 * Main exam engine that manages the exam session.
 */

import { useState, useEffect } from "react";
import mockExamService from "@/lib/services/mock-exam";
import MockExamTimer from "./MockExamTimer";
import MockExamNavigation from "./MockExamNavigation";
import MockExamResult from "./MockExamResult";
import MockExamAnalysis from "./MockExamAnalysis";

export default function MockExamEngine({ exam, onComplete, onExit }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(exam.duration * 60); // seconds
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const currentQuestion = exam.questions[currentQuestionIndex];
  const totalQuestions = exam.questions.length;

  // Timer countdown
  useEffect(() => {
    if (examSubmitted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examSubmitted, timeLeft]);

  const handleSubmit = () => {
    // Save all answers to service
    Object.entries(answers).forEach(([questionId, answer]) => {
      mockExamService.submitAnswer(exam.id, questionId, answer);
    });

    // Submit exam
    const examResult = mockExamService.submitExam(exam.id);
    setResult(examResult);
    setExamSubmitted(true);
  };

  const handleAutoSubmit = () => {
    if (!examSubmitted) {
      handleSubmit();
    }
  };

  const handleAnswerSelect = (answer) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answer,
    }));
  };

  const handleQuestionClick = (index) => {
    setCurrentQuestionIndex(index);
  };

  const handleRetry = () => {
    const newExam = mockExamService.retryExam(exam.id);
    onComplete(newExam);
  };

  const handleExport = () => {
    const json = mockExamService.exportResult(exam.id);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `exam-result-${exam.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (examSubmitted && result) {
    if (showAnalysis) {
      return (
        <MockExamAnalysis
          result={result}
          questions={exam.questions}
          answers={answers}
          onBack={() => setShowAnalysis(false)}
          onRetry={handleRetry}
          onExport={handleExport}
          onExit={onExit}
        />
      );
    }

    return (
      <MockExamResult
        result={result}
        onViewAnalysis={() => setShowAnalysis(true)}
        onRetry={handleRetry}
        onExport={handleExport}
        onExit={onExit}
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
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}>
          <button
            onClick={onExit}
            style={{
              background: "none",
              border: "none",
              color: "#6b7280",
              fontSize: 14,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ← ออก
          </button>
          <MockExamTimer timeLeft={timeLeft} />
        </div>

        {/* Progress */}
        <div style={{
          background: "white",
          borderRadius: 12,
          padding: "16px 20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          marginBottom: 20,
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#6b7280" }}>
              คำถามที่ {currentQuestionIndex + 1} / {totalQuestions}
            </span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#2563eb" }}>
              {Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)}%
            </span>
          </div>
          <div style={{
            height: 8,
            background: "#e5e7eb",
            borderRadius: 4,
            overflow: "hidden",
          }}>
            <div style={{
              height: "100%",
              width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`,
              background: "#2563eb",
              borderRadius: 4,
              transition: "width 0.3s ease",
            }} />
          </div>
        </div>

        {/* Question */}
        <div style={{
          background: "white",
          borderRadius: 12,
          padding: "24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          marginBottom: 20,
        }}>
          <div style={{ marginBottom: 20 }}>
            <span style={{
              background: "#2563eb",
              color: "white",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 600,
            }}>
              {currentQuestion.difficulty || "medium"}
            </span>
          </div>
          <h3 style={{
            margin: "0 0 20px",
            fontSize: 18,
            fontWeight: 600,
            color: "#1a1a2e",
            lineHeight: 1.5,
          }}>
            {currentQuestion.question}
          </h3>

          {/* Options */}
          <div style={{ display: "grid", gap: 10 }}>
            {currentQuestion.choices?.map((option, index) => {
              const isSelected = answers[currentQuestion.id] === option;
              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  style={{
                    padding: "14px 16px",
                    borderRadius: 8,
                    border: isSelected ? "2px solid #2563eb" : "1.5px solid #e5e7eb",
                    background: isSelected ? "#eff6ff" : "white",
                    cursor: "pointer",
                    fontSize: 14,
                    fontFamily: "inherit",
                    textAlign: "left",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{
                      background: isSelected ? "#2563eb" : "#e5e7eb",
                      color: isSelected ? "white" : "#6b7280",
                      borderRadius: "50%",
                      width: 24,
                      height: 24,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 600,
                      flexShrink: 0,
                    }}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span style={{ flex: 1 }}>{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <MockExamNavigation
          currentIndex={currentQuestionIndex}
          totalQuestions={totalQuestions}
          answers={answers}
          onQuestionClick={handleQuestionClick}
          onSubmit={handleSubmit}
          onPrevious={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
          onNext={() => setCurrentQuestionIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
        />
      </div>
    </div>
  );
}