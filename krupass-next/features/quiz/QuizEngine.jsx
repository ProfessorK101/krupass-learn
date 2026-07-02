"use client";

/**
 * QuizEngine
 *
 * Main quiz controller component.
 * Manages quiz state, navigation, and completion.
 */

import { useState, useEffect, useCallback } from "react";
import QuizQuestion from "./QuizQuestion";
import QuizResult from "./QuizResult";
import QuizReview from "./QuizReview";
import QuizTimer from "./QuizTimer";
import QuizProgress from "./QuizProgress";
import quizService from "@/lib/services/quiz";

export default function QuizEngine({ config, onExit }) {
  const [session, setSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize quiz
  useEffect(() => {
    const initQuiz = async () => {
      try {
        const { mode, subjectId, chapterId } = config;
        const newSession = await quizService.startQuiz(mode, subjectId, chapterId);
        setSession(newSession);
        setCurrentQuestion(quizService.getQuestion(newSession.id));
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    initQuiz();
  }, [config]);

  const handleAnswerSelect = useCallback((answer) => {
    setSelectedAnswer(answer);
  }, []);

  const handleSubmitAnswer = useCallback(() => {
    if (!session || !currentQuestion || selectedAnswer === null) return;

    const { correct, correctAnswer } = quizService.submitAnswer(
      session.id,
      currentQuestion.id,
      selectedAnswer
    );

    setIsCorrect(correct);
    setShowExplanation(true);
  }, [session, currentQuestion, selectedAnswer]);

  const handleNext = useCallback(() => {
    if (!session) return;

    const hasNext = quizService.nextQuestion(session.id);
    if (hasNext) {
      setCurrentQuestion(quizService.getQuestion(session.id));
      setSelectedAnswer(null);
      setShowExplanation(false);
      setIsCorrect(null);
    } else {
      // Quiz completed
      const quizResult = quizService.completeQuiz(session.id);
      setResult(quizResult);
      setQuizCompleted(true);
    }
  }, [session]);

  const handlePrevious = useCallback(() => {
    if (!session) return;

    const hasPrev = quizService.previousQuestion(session.id);
    if (hasPrev) {
      setCurrentQuestion(quizService.getQuestion(session.id));
      const prevAnswer = session.answers[currentQuestion.id];
      setSelectedAnswer(prevAnswer?.answer ?? null);
      setShowExplanation(prevAnswer?.answer !== undefined);
      setIsCorrect(prevAnswer?.correct ?? null);
    }
  }, [session, currentQuestion]);

  const handleRetry = useCallback(() => {
    if (!session) return;
    const newSession = quizService.retryWrongAnswers(session.id);
    setSession(newSession);
    setCurrentQuestion(quizService.getQuestion(newSession.id));
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    setQuizCompleted(false);
    setResult(null);
  }, [session]);

  const handleExit = useCallback(() => {
    onExit();
  }, [onExit]);

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f6fa",
        fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      }}>
        <div style={{ fontSize: 14, color: "#6b7280" }}>กำลังโหลดข้อสอบ...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f6fa",
        fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
          <h2 style={{ margin: "0 0 8px", fontSize: 20, color: "#dc2626" }}>เกิดข้อผิดพลาด</h2>
          <p style={{ margin: "0 0 24px", fontSize: 14, color: "#6b7280" }}>{error}</p>
          <button
            onClick={onExit}
            style={{
              padding: "10px 24px",
              borderRadius: 8,
              border: "none",
              background: "#2563eb",
              color: "white",
              fontSize: 14,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            กลับ
          </button>
        </div>
      </div>
    );
  }

  if (quizCompleted && result) {
    return <QuizResult result={result} onRetry={handleRetry} onExit={onExit} />;
  }

  if (!session || !currentQuestion) {
    return null;
  }

  const currentIndex = session.currentIndex;
  const totalQuestions = session.questions.length;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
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
          <QuizTimer startTime={session.startTime} />
        </div>

        {/* Progress */}
        <QuizProgress current={currentIndex + 1} total={totalQuestions} />

        {/* Question */}
        <QuizQuestion
          question={currentQuestion}
          selectedAnswer={selectedAnswer}
          onSelect={handleAnswerSelect}
          onSubmit={handleSubmitAnswer}
          showExplanation={showExplanation}
          isCorrect={isCorrect}
          disabled={showExplanation}
        />

        {/* Navigation */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: "1.5px solid #e5e7eb",
              background: "white",
              cursor: currentIndex === 0 ? "not-allowed" : "pointer",
              fontSize: 14,
              fontFamily: "inherit",
              color: currentIndex === 0 ? "#9ca3af" : "#374151",
            }}
          >
            ← ก่อนหน้า
          </button>

          {showExplanation ? (
            <button
              onClick={handleNext}
              style={{
                padding: "10px 20px",
                borderRadius: 8,
                border: "none",
                background: "#2563eb",
                color: "white",
                fontSize: 14,
                cursor: "pointer",
                fontFamily: "inherit",
                fontWeight: 600,
              }}
            >
              {currentIndex < totalQuestions - 1 ? "ถัดไป →" : "ดูผลสอบ"}
            </button>
          ) : (
            <button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null}
              style={{
                padding: "10px 20px",
                borderRadius: 8,
                border: "none",
                background: selectedAnswer === null ? "#9ca3af" : "#2563eb",
                color: "white",
                fontSize: 14,
                cursor: selectedAnswer === null ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                fontWeight: 600,
              }}
            >
              ตอบ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}