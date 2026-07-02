"use client";

/**
 * StudyPathCard
 *
 * Visual learning path showing next steps in sequence:
 * "Next Lesson" → "Quiz on Topic" → "Review Wrong Answers" → "Mock Exam"
 * Each step has a "Start" button that navigates to the appropriate feature.
 *
 * Milestone 13 — Adaptive Learning & Recommendation Engine
 */
export default function StudyPathCard({ recommendations, onStartAction }) {
  const styles = {
    container: {
      background: "white",
      borderRadius: 12,
      padding: 20,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    title: { fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 4px 0" },
    subtitle: { fontSize: 12, color: "#6b7280", marginBottom: 16 },
    path: {
      display: "flex",
      alignItems: "center",
      gap: 4,
      flexWrap: "wrap",
    },
    step: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 6,
      padding: "16px 14px",
      borderRadius: 10,
      border: "2px solid #e5e7eb",
      flex: 1,
      minWidth: 140,
      textAlign: "center",
      cursor: "pointer",
      transition: "all 0.2s",
    },
    stepActive: {
      borderColor: "#1a1a2e",
      background: "#f8fafc",
    },
    stepCompleted: {
      borderColor: "#bbf7d0",
      background: "#f0fdf4",
    },
    stepIcon: { fontSize: 24, marginBottom: 4 },
    stepTitle: { fontSize: 13, fontWeight: 700, color: "#1a1a2e" },
    stepDesc: { fontSize: 11, color: "#6b7280", marginBottom: 4 },
    stepTime: { fontSize: 11, color: "#9ca3af", marginBottom: 8 },
    startBtn: {
      padding: "6px 16px",
      borderRadius: 6,
      border: "none",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
      fontWeight: 600,
      background: "#1a1a2e",
      color: "white",
      transition: "all 0.2s",
    },
    startBtnDone: {
      background: "#16a34a",
    },
    arrow: {
      fontSize: 20,
      color: "#d1d5db",
      flexShrink: 0,
    },
    empty: { textAlign: "center", padding: 30, color: "#9ca3af", fontSize: 14 },
  };

  // Build path steps from recommendations
  const pathSteps = [];
  if (recommendations) {
    // Look for existing recommendations to map to steps
    const hasLesson = recommendations.nextLesson;
    const hasQuiz = recommendations.nextQuiz;
    const hasReview = recommendations.reviewRecommendation;
    const hasMockExam = recommendations.nextMockExam;

    if (hasLesson) {
      pathSteps.push({
        id: "lesson",
        icon: "📖",
        title: "เรียนบทต่อไป",
        desc: hasLesson.data?.title || "บทเรียนถัดไป",
        time: `${hasLesson.estimatedMinutes} นาที`,
        action: hasLesson.action,
        data: hasLesson.data,
        priority: hasLesson.priority,
      });
    }

    if (hasQuiz) {
      pathSteps.push({
        id: "quiz",
        icon: "📝",
        title: "ทำแบบทดสอบ",
        desc: hasQuiz.reason || "ทดสอบความเข้าใจ",
        time: `${hasQuiz.estimatedMinutes} นาที`,
        action: "quiz",
        data: hasQuiz.data,
        priority: hasQuiz.priority,
      });
    }

    if (hasReview) {
      pathSteps.push({
        id: "review",
        icon: "🔄",
        title: "ทบทวนข้อผิด",
        desc: `${hasReview.data?.wrongCount || 0} ข้อที่ต้องทบทวน`,
        time: `${hasReview.estimatedMinutes} นาที`,
        action: "review",
        data: hasReview.data,
        priority: hasReview.priority,
      });
    }

    if (hasMockExam) {
      pathSteps.push({
        id: "mock-exam",
        icon: "📋",
        title: "ข้อสอบจำลอง",
        desc: hasMockExam.data?.preset || "ทดสอบความพร้อม",
        time: `${hasMockExam.estimatedMinutes} นาที`,
        action: "mock-exam",
        data: hasMockExam.data,
        priority: hasMockExam.priority,
      });
    }
  }

  if (pathSteps.length === 0) {
    return (
      <div style={styles.container}>
        <h3 style={styles.title}>🧭 เส้นทางการเรียนรู้</h3>
        <div style={styles.empty}>ยังไม่มีเส้นทาง — เริ่มเรียนเพื่อสร้างเส้นทางของคุณ</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>🧭 เส้นทางการเรียนรู้</h3>
      <div style={styles.subtitle}>
        ขั้นตอนถัดไปสำหรับการเรียนรู้ของคุณ — {pathSteps.length} ขั้นตอน
      </div>

      <div style={styles.path}>
        {pathSteps.map((step, i) => (
          <div key={step.id} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div
              style={{
                ...styles.step,
                ...(i === 0 ? styles.stepActive : {}),
              }}
              onClick={() => {
                if (onStartAction) {
                  onStartAction({
                    action: step.action,
                    data: step.data,
                    type: step.title,
                  });
                }
              }}
            >
              <div style={styles.stepIcon}>{step.icon}</div>
              <div style={styles.stepTitle}>{step.title}</div>
              <div style={styles.stepDesc}>{step.desc}</div>
              <div style={styles.stepTime}>⏱ {step.time}</div>
              <button
                style={{ ...styles.startBtn, ...(i === 0 ? {} : {}) }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onStartAction) {
                    onStartAction({
                      action: step.action,
                      data: step.data,
                      type: step.title,
                    });
                  }
                }}
              >
                {i === 0 ? "เริ่มเลย" : "เริ่ม"}
              </button>
            </div>
            {i < pathSteps.length - 1 && (
              <div style={styles.arrow}>→</div>
            )}
          </div>
        ))}
      </div>

      {pathSteps.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: "#6b7280", textAlign: "center" }}>
          💡 ทำตามขั้นตอนทีละขั้นเพื่อประสิทธิภาพสูงสุด
        </div>
      )}
    </div>
  );
}