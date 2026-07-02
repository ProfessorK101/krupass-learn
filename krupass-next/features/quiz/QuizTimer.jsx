"use client";

/**
 * QuizTimer
 *
 * Displays elapsed time during quiz.
 */

import { useState, useEffect } from "react";

export default function QuizTimer({ startTime }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 6,
      background: "white",
      padding: "6px 14px",
      borderRadius: 8,
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    }}>
      <span style={{ fontSize: 14 }}>⏱️</span>
      <span style={{
        fontSize: 14,
        fontWeight: 600,
        color: "#1a1a2e",
        fontFamily: "monospace",
      }}>
        {formatTime(elapsed)}
      </span>
    </div>
  );
}