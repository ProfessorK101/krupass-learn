"use client";

/**
 * AdminDashboard
 *
 * Main admin dashboard showing content statistics and quick actions.
 * Now includes publishing workflow (Milestone 12).
 */
import { useState } from "react";
import adminService from "../../services/AdminService.js";
import SubjectList from "./subjects/SubjectList.jsx";
import ChapterList from "./chapters/ChapterList.jsx";
import LessonEditor from "./lessons/LessonEditor.jsx";
import QuestionList from "./questions/QuestionList.jsx";
import ImportDashboard from "./import/ImportDashboard.jsx";
import PublishManager from "./publishing/PublishManager.jsx";

export default function AdminDashboard({ onBack }) {
  const [page, setPage] = useState("overview"); // overview | subjects | chapters | lessons | questions | import | publishing
  const [stats, setStats] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    setLoading(true);
    try {
      const contentStats = await adminService.getContentStats();
      setStats(contentStats);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const navigateTo = (target) => {
    setSelectedLesson(null);
    setSelectedChapter(null);
    setSelectedSubject(null);
    setPage(target);
  };

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setPage("chapters");
  };

  const handleChapterSelect = (chapter) => {
    setSelectedChapter(chapter);
    setPage("lessons");
  };

  const handleLessonSelect = (lesson) => {
    setSelectedLesson(lesson);
    setPage("lesson-editor");
  };

  const handleBack = () => {
    if (page === "lesson-editor") {
      setSelectedLesson(null);
      setPage("lessons");
    } else if (page === "lessons") {
      setSelectedChapter(null);
      setPage("chapters");
    } else if (page === "chapters") {
      setSelectedSubject(null);
      setPage("subjects");
    } else {
      setPage("overview");
    }
  };

  const styles = {
    container: {
      fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
      minHeight: "100vh",
      background: "#f0f2f5",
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
    nav: {
      display: "flex",
      gap: 12,
      padding: "16px 24px",
      background: "white",
      borderBottom: "1px solid #e2e8f0",
      flexWrap: "wrap",
    },
    navBtn: {
      padding: "8px 20px",
      borderRadius: 8,
      border: "1.5px solid #e2e8f0",
      background: "white",
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
      color: "#475569",
      fontWeight: 600,
    },
    navBtnActive: {
      background: "#1a1a2e",
      color: "white",
      border: "1.5px solid #1a1a2e",
    },
    publishingBtn: {
      padding: "8px 20px",
      borderRadius: 8,
      border: "1.5px solid #16a34a",
      background: "#f0fdf4",
      cursor: "pointer",
      fontSize: 14,
      fontFamily: "inherit",
      color: "#16a34a",
      fontWeight: 600,
    },
    content: { maxWidth: 1200, margin: "0 auto", padding: "24px" },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: 16,
      marginBottom: 24,
    },
    statCard: {
      background: "white",
      borderRadius: 12,
      padding: "20px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      textAlign: "center",
    },
    statValue: { fontSize: 32, fontWeight: 700, color: "#1a1a2e", margin: "4px 0" },
    statLabel: { fontSize: 13, color: "#6b7280" },
    error: {
      background: "#fef2f2",
      color: "#dc2626",
      padding: "12px 16px",
      borderRadius: 8,
      marginBottom: 16,
      fontSize: 14,
    },
  };

  if (loading) {
    return (
      <div style={{ ...styles.container, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: 14, color: "#6b7280" }}>กำลังโหลด...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>📊 ระบบจัดการเนื้อหา (CMS)</h1>
          <div style={styles.headerSub}>Milestone 9+12 — Content Management & Publishing</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {page !== "overview" && (
            <button style={styles.backBtn} onClick={handleBack}>
              ← กลับ
            </button>
          )}
          <button style={styles.backBtn} onClick={onBack}>
            ✕ ปิด
          </button>
        </div>
      </div>

      {/* Navigation */}
      {page === "overview" && (
        <div style={styles.nav}>
          <button
            style={{ ...styles.navBtn, ...styles.navBtnActive }}
            onClick={() => navigateTo("overview")}
          >
            ภาพรวม
          </button>
          <button style={styles.navBtn} onClick={() => navigateTo("subjects")}>
            จัดการวิชา
          </button>
          <button style={styles.navBtn} onClick={() => navigateTo("questions")}>
            จัดการข้อสอบ
          </button>
          <button style={styles.publishingBtn} onClick={() => navigateTo("publishing")}>
            📢 ตรวจสอบ & เผยแพร่
          </button>
        </div>
      )}

      {/* Error */}
      {error && <div style={{ ...styles.error, maxWidth: 1200, margin: "16px auto" }}>{error}</div>}

      {/* Content */}
      <div style={styles.content}>
        {page === "overview" && (
          <>
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{stats?.totalSubjects || 0}</div>
                <div style={styles.statLabel}>วิชา (Subjects)</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{stats?.totalChapters || 0}</div>
                <div style={styles.statLabel}>บท (Chapters)</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{stats?.totalLessons || 0}</div>
                <div style={styles.statLabel}>บทเรียนทั้งหมด</div>
              </div>
              <div style={styles.statCard}>
                <div style={{ ...styles.statValue, color: "#16a34a" }}>{stats?.publishedLessons || 0}</div>
                <div style={styles.statLabel}>เผยแพร่แล้ว</div>
              </div>
              <div style={styles.statCard}>
                <div style={{ ...styles.statValue, color: "#f59e0b" }}>{stats?.draftLessons || 0}</div>
                <div style={styles.statLabel}>ร่าง (Draft)</div>
              </div>
            </div>

            <div style={{ background: "white", borderRadius: 12, padding: 32, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 18, color: "#1a1a2e" }}>ยินดีต้อนรับสู่ CMS</h2>
              <p style={{ fontSize: 14, color: "#6b7280", margin: "0 0 24px" }}>
                ระบบจัดการเนื้อหาช่วยให้คุณสร้าง แก้ไข และเผยแพร่บทเรียนได้โดยไม่ต้องเขียนโค้ด
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  style={{
                    padding: "12px 32px",
                    background: "#1a1a2e",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 15,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                  onClick={() => navigateTo("subjects")}
                >
                  เริ่มต้นจัดการเนื้อหา →
                </button>
                <button
                  style={{
                    padding: "12px 32px",
                    background: "#16a34a",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 15,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                  onClick={() => navigateTo("publishing")}
                >
                  📢 ตรวจสอบ & เผยแพร่
                </button>
              </div>
            </div>
          </>
        )}

        {page === "subjects" && (
          <SubjectList
            onSelect={handleSubjectSelect}
            onBack={handleBack}
            onStatsUpdate={loadStats}
          />
        )}

        {page === "chapters" && selectedSubject && (
          <ChapterList
            subject={selectedSubject}
            onSelect={handleChapterSelect}
            onBack={handleBack}
            onStatsUpdate={loadStats}
          />
        )}

        {page === "questions" && (
          <QuestionList onStatsUpdate={loadStats} />
        )}

        {page === "import" && (
          <ImportDashboard onBack={() => navigateTo("overview")} />
        )}

        {page === "lessons" && selectedChapter && (
          <LessonEditor
            chapter={selectedChapter}
            lesson={selectedLesson}
            onSelect={handleLessonSelect}
            onBack={handleBack}
            onStatsUpdate={loadStats}
          />
        )}

        {page === "lesson-editor" && selectedLesson && (
          <LessonEditor
            chapter={selectedChapter}
            lesson={selectedLesson}
            isEditing={true}
            onBack={handleBack}
            onStatsUpdate={loadStats}
          />
        )}

        {page === "publishing" && (
          <PublishManager />
        )}
      </div>
    </div>
  );
}