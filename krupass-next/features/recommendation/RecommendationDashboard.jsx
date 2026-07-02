"use client";

/**
 * RecommendationDashboard
 *
 * Main recommendation hub showing learner profile, daily plan,
 * study path, weak topics, and recommendation history.
 *
 * Milestone 13 — Adaptive Learning & Recommendation Engine
 */
import { useState, useEffect, useCallback } from "react";
import recommendationService from "../../services/RecommendationService.js";
import DailyPlanCard from "./DailyPlanCard.jsx";
import WeakTopicCard from "./WeakTopicCard.jsx";
import StudyPathCard from "./StudyPathCard.jsx";
import RecommendationHistory from "./RecommendationHistory.jsx";

export default function RecommendationDashboard({ onBack, onNavigate }) {
  const [activeTab, setActiveTab] = useState("overview"); // overview | history
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const allData = recommendationService.getAllRecommendations();
      setData(allData);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStartAction = (rec) => {
    // Save to history
    recommendationService.saveHistoryEntry({
      type: rec.type || "Unknown",
      action: rec.action,
      priority: rec.priority || "Low",
      reason: rec.reason || "",
      data: rec.data,
    });

    // Navigate based on action type
    if (onNavigate) {
      onNavigate(rec);
    }
  };

  const profile = data?.profile;

  const styles = {
    container: {
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      minHeight: "100vh",
      background: "#f5f6fa",
    },
    header: {
      background: "linear-gradient(135deg, #1a1a2e, #16213e)",
      color: "white",
      padding: "16px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    },
    headerTitle: { fontSize: 20, fontWeight: 700, margin: 0 },
    headerSub: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
    backBtn: {
      background: "rgba(255,255,255,0.1)",
      border: "none",
      color: "white",
      padding: "8px 16px",
      borderRadius: 8,
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
    },
    content: { maxWidth: 1200, margin: "0 auto", padding: "24px" },
    tabs: {
      display: "flex",
      gap: 8,
      marginBottom: 20,
      background: "white",
      borderRadius: 12,
      padding: 12,
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    },
    tab: {
      padding: "8px 20px",
      borderRadius: 8,
      border: "1.5px solid #e5e7eb",
      background: "white",
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
      color: "#475569",
      fontWeight: 600,
    },
    tabActive: {
      background: "#1a1a2e",
      color: "white",
      border: "1.5px solid #1a1a2e",
    },
    profileBar: {
      background: "white",
      borderRadius: 12,
      padding: "16px 20px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      marginBottom: 20,
    },
    profileRow: {
      display: "flex",
      gap: 20,
      alignItems: "center",
      flexWrap: "wrap",
    },
    profileStat: { textAlign: "center", minWidth: 80 },
    profileValue: { fontSize: 24, fontWeight: 700, color: "#1a1a2e" },
    profileLabel: { fontSize: 11, color: "#6b7280", marginTop: 2 },
    grid2: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
      gap: 20,
      marginBottom: 20,
    },
    grid3: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
      gap: 20,
      marginBottom: 20,
    },
    loading: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      fontSize: 14,
      color: "#6b7280",
    },
    error: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: "12px 16px",
      borderRadius: 8,
      marginBottom: 16,
      fontSize: 14,
    },
    refreshBtn: {
      padding: "8px 16px",
      background: "#1a1a2e",
      color: "white",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
    },
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>กำลังวิเคราะห์ข้อมูล...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <div style={styles.error}>{error}</div>
          <button style={styles.refreshBtn} onClick={loadData}>ลองอีกครั้ง</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>🎯 คำแนะนำเฉพาะบุคคล</h1>
          <div style={styles.headerSub}>Adaptive Learning & Recommendation Engine</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...styles.backBtn, background: "rgba(255,255,255,0.1)" }} onClick={loadData}>
            🔄 รีเฟรช
          </button>
          <button style={styles.backBtn} onClick={onBack}>
            ✕ ปิด
          </button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Profile Bar */}
        {profile && (
          <div style={styles.profileBar}>
            <div style={styles.profileRow}>
              <div style={styles.profileStat}>
                <div style={{ ...styles.profileValue, color: profile.overallProgress.percentage >= 80 ? "#16a34a" : profile.overallProgress.percentage >= 50 ? "#d97706" : "#dc2626" }}>
                  {profile.overallProgress.percentage}%
                </div>
                <div style={styles.profileLabel}>ความคืบหน้า</div>
              </div>
              <div style={styles.profileStat}>
                <div style={styles.profileValue}>{profile.studyStreak}</div>
                <div style={styles.profileLabel}>วันติดต่อกัน</div>
              </div>
              <div style={styles.profileStat}>
                <div style={styles.profileValue}>{profile.quizStats.averageScore}%</div>
                <div style={styles.profileLabel}>คะแนนเฉลี่ย</div>
              </div>
              <div style={styles.profileStat}>
                <div style={styles.profileValue}>{profile.examStats.totalExams}</div>
                <div style={styles.profileLabel}>สอบจำลอง</div>
              </div>
              <div style={styles.profileStat}>
                <div style={styles.profileValue}>{profile.totalLessonsCompleted}</div>
                <div style={styles.profileLabel}>เรียนแล้ว</div>
              </div>
              <div style={styles.profileStat}>
                <div style={styles.profileValue}>{profile.bookmarkCount}</div>
                <div style={styles.profileLabel}>ที่คั่นหน้า</div>
              </div>
              {profile.estimatedCompletion?.daysRemaining !== null && (
                <div style={styles.profileStat}>
                  <div style={styles.profileValue}>{profile.estimatedCompletion.daysRemaining} วัน</div>
                  <div style={styles.profileLabel}>ประมาณการสำเร็จ</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(activeTab === "overview" ? styles.tabActive : {}) }}
            onClick={() => setActiveTab("overview")}
          >
            📊 ภาพรวม
          </button>
          <button
            style={{ ...styles.tab, ...(activeTab === "history" ? styles.tabActive : {}) }}
            onClick={() => setActiveTab("history")}
          >
            📜 ประวัติ
          </button>
        </div>

        {activeTab === "overview" && (
          <>
            {/* Daily Plan */}
            <div style={{ marginBottom: 20 }}>
              <DailyPlanCard
                dailyPlan={data?.dailyPlan}
                onStartAction={handleStartAction}
              />
            </div>

            {/* Study Path + Weak Topics */}
            <div style={styles.grid2}>
              <StudyPathCard
                recommendations={data}
                onStartAction={handleStartAction}
              />
              <WeakTopicCard
                weakTopics={profile?.weakTopics}
                weakSubjects={profile?.overallProgress ? [] : []}
                onNavigate={handleStartAction}
              />
            </div>

            {/* Weak subjects summary */}
            {data?.profile?.weakTopics && data.profile.weakTopics.length > 0 && (
              <div style={{ background: "white", borderRadius: 12, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 12px 0" }}>
                  🎯 คำแนะนำทั้งหมด
                </h3>
                <div style={styles.grid3}>
                  {data?.nextLesson && (
                    <div style={{ padding: "14px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#f9fafb" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 }}>📖 {data.nextLesson.type}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{data.nextLesson.reason}</div>
                    </div>
                  )}
                  {data?.nextQuiz && (
                    <div style={{ padding: "14px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#f9fafb" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 }}>📝 {data.nextQuiz.type}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{data.nextQuiz.reason}</div>
                    </div>
                  )}
                  {data?.nextMockExam && (
                    <div style={{ padding: "14px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#f9fafb" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 }}>📋 {data.nextMockExam.type}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{data.nextMockExam.reason}</div>
                    </div>
                  )}
                  {data?.reviewRecommendation && (
                    <div style={{ padding: "14px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#f9fafb" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 }}>🔄 {data.reviewRecommendation.type}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{data.reviewRecommendation.reason}</div>
                    </div>
                  )}
                  {data?.revisionReminder && (
                    <div style={{ padding: "14px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#f9fafb" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e", marginBottom: 4 }}>⏰ {data.revisionReminder.type}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{data.revisionReminder.reason}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === "history" && (
          <RecommendationHistory
            history={recommendationService.getHistory()}
            onBack={() => setActiveTab("overview")}
          />
        )}
      </div>
    </div>
  );
}