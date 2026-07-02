/**
 * DashboardPage
 *
 * Main analytics dashboard page.
 * Supports loading, error, and empty states.
 */
import { useState, useEffect, useCallback } from "react";
import dashboardService from "../../services/DashboardService";
import OverallProgressCard from "./OverallProgressCard";
import SubjectProgressCard from "./SubjectProgressCard";
import ChapterProgressCard from "./ChapterProgressCard";
import StudyStreakCard from "./StudyStreakCard";
import RecentActivityCard from "./RecentActivityCard";
import WeakTopicsCard from "./WeakTopicsCard";
import QuizHistoryCard from "./QuizHistoryCard";
import StudyRecommendationCard from "./StudyRecommendationCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";

export default function DashboardPage({ onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const dashboardData = dashboardService.getFullDashboard();
      setData(dashboardData);
    } catch (err) {
      setError(err.message || "ไม่สามารถโหลดข้อมูลได้");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return <LoadingSpinner message="กำลังโหลดข้อมูล..." fullPage />;
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", background: "#f5f6fa", fontFamily: "'Sarabun','Noto Sans Thai',sans-serif", padding: "20px 14px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: "#2563eb", fontSize: 14, cursor: "pointer", marginBottom: 12, fontFamily: "inherit" }}>← กลับ</button>
          <EmptyState
            icon="⚠️"
            title="เกิดข้อผิดพลาด"
            message={error}
            actionLabel="ลองอีกครั้ง"
            onAction={loadData}
          />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ minHeight: "100vh", background: "#f5f6fa", fontFamily: "'Sarabun','Noto Sans Thai',sans-serif", padding: "20px 14px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: "#2563eb", fontSize: 14, cursor: "pointer", marginBottom: 12, fontFamily: "inherit" }}>← กลับ</button>
          <EmptyState icon="📭" title="ไม่มีข้อมูล" message="ยังไม่มีข้อมูลการเรียนรู้ กรุณาเริ่มเรียนก่อน" />
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      padding: "20px 14px",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ marginBottom: 24 }}>
          <button
            onClick={onBack}
            aria-label="กลับ"
            style={{
              background: "none",
              border: "none",
              color: "#2563eb",
              fontSize: 14,
              cursor: "pointer",
              marginBottom: 12,
              fontFamily: "inherit",
            }}
          >
            ← กลับ
          </button>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#1a1a2e" }}>
            📊 วิเคราะห์การเรียนรู้
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "#6b7280" }}>
            ติดตามความคืบหน้าและประสิทธิภาพการเรียนรู้ของคุณ
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 20,
        }}>
          <OverallProgressCard data={data.overall} />
          <StudyStreakCard streak={data.studyStreak} />
          <SubjectProgressCard subjects={data.subjects} />
          <QuizHistoryCard quizStats={data.quizStats} recentQuizzes={data.recentQuizzes} />
          <StudyRecommendationCard nextLesson={data.nextLesson} nextQuiz={data.nextQuiz} />
          <WeakTopicsCard weakTopics={data.weakTopics} weakSubjects={data.weakSubjects} />
          <RecentActivityCard activities={data.recentActivity} />
          <div style={{ gridColumn: "1 / -1" }}>
            <ChapterProgressCard chapters={data.chapters} />
          </div>
        </div>
      </div>
    </div>
  );
}