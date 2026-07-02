"use client";

/**
 * StudyView — Redesigned Lesson Reading Experience
 *
 * Milestone 14A — Lesson UX Improvements
 *
 * Features:
 * - Typography optimized for long reading
 * - Wider content layout
 * - Better spacing
 * - Sticky section navigation
 * - Estimated reading time
 * - Lesson progress indicator
 * - Previous / next lesson navigation
 * - Responsive mobile reading
 */
import { useMemo, useState, useCallback } from "react";
import TopicCard from "@/components/shared/TopicCard";
import BookmarkButton from "@/components/shared/BookmarkButton";
import { isBookmarked } from "@/lib/utils/bookmarks";

const STUDY_CARDS = [
  { id: "quick", label: "Quick tips", field: "quick", accent: "#2563eb" },
  { id: "easy", label: "พื้นฐาน", field: "easy", accent: "#16a34a" },
  { id: "medium", label: "ออกสอบบ่อย", field: "medium", accent: "#d97706" },
  { id: "hard", label: "จุดสับสน", field: "hard", accent: "#dc2626" },
  { id: "tip", label: "เทคนิคจำ", field: "tip", accent: "#92400e" },
];

const READING_SPEED_WPM = 200; // words per minute for Thai text

/**
 * Estimate reading time from text content.
 */
function estimateReadingTime(...texts) {
  const totalWords = texts
    .filter(Boolean)
    .reduce((sum, t) => sum + t.split(/\s+/).filter(Boolean).length, 0);
  const minutes = Math.ceil(totalWords / READING_SPEED_WPM);
  return Math.max(1, minutes);
}

/**
 * Get previous and next subtopic for navigation.
 */
function getAdjacentLessons(section, topic, currentSubId) {
  if (!section || !topic || !topic.subtopics) return { prev: null, next: null };

  // Get all topics and their subtopics in order
  const allSubs = [];
  section.topics.forEach((t) => {
    t.subtopics.forEach((s) => {
      allSubs.push({ ...s, topicId: t.id, sectionId: section.id });
    });
  });

  const currentIndex = allSubs.findIndex((s) => s.id === currentSubId);
  return {
    prev: currentIndex > 0 ? allSubs[currentIndex - 1] : null,
    next: currentIndex < allSubs.length - 1 ? allSubs[currentIndex + 1] : null,
  };
}

const styles = {
  // Main container - wider than default
  container: {
    fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
    maxWidth: 960,
    margin: "0 auto",
    padding: "0 16px",
  },

  // Section header
  sectionHeader: {
    borderRadius: 12,
    padding: "14px 18px",
    marginBottom: 20,
  },
  sectionLabel: { fontWeight: 700, fontSize: 15 },
  sectionMeta: { fontSize: 13, marginTop: 2, opacity: 0.7 },

  // Topic list
  topicList: { marginBottom: 24 },

  // Back button
  backBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "inherit",
    marginBottom: 14,
    padding: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
  },

  // Topic detail header with progress
  topicHeader: { fontWeight: 700, fontSize: 18, marginBottom: 12 },
  progressCard: {
    borderRadius: 10,
    padding: "14px 16px",
    marginBottom: 16,
  },
  progressRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressStat: { fontSize: 14, fontWeight: 600 },
  progressBar: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
    transition: "width 0.4s ease",
  },
  quizBtn: {
    width: "100%",
    padding: "10px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "inherit",
    marginBottom: 16,
    textAlign: "center",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  // Subtopic list item
  subItem: {
    background: "white",
    borderRadius: 12,
    padding: "14px 16px",
    marginBottom: 10,
    border: "1.5px solid #e5e7eb",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  subTitle: { fontWeight: 600, fontSize: 15, color: "#1a1a2e", marginBottom: 3 },
  subHint: { fontSize: 13, color: "#9ca3af" },

  // --- Lesson Detail Styles ---
  lessonHeader: {
    marginBottom: 20,
  },
  lessonTitle: { fontSize: 20, fontWeight: 700, color: "#1a1a2e", margin: "0 0 8px 0", lineHeight: 1.4 },
  lessonMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    alignItems: "center",
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 12,
  },
  metaBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "3px 10px",
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottom: "1.5px solid #e5e7eb",
  },
  toolbarActions: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
  modeBtn: {
    padding: "6px 12px",
    borderRadius: 6,
    border: "1.5px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
    fontSize: 12,
    fontFamily: "inherit",
    fontWeight: 600,
    color: "#6b7280",
  },
  modeBtnActive: {
    background: "#1a1a2e",
    color: "white",
    border: "1.5px solid #1a1a2e",
  },
  completeBtn: {
    padding: "6px 14px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontSize: 12,
    fontFamily: "inherit",
    fontWeight: 600,
  },

  // Sticky section navigation
  stickyNav: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "white",
    borderRadius: 10,
    padding: "10px 14px",
    marginBottom: 20,
    border: "1.5px solid #e5e7eb",
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  },
  navDot: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 10px",
    borderRadius: 16,
    fontSize: 12,
    fontWeight: 600,
    border: "1.5px solid transparent",
    cursor: "pointer",
    transition: "all 0.2s",
  },

  // Content section - optimized for reading
  contentSection: {
    borderRadius: 12,
    padding: "20px 24px",
    marginBottom: 20,
    lineHeight: 1.8,
    fontSize: 16,
    maxWidth: 680,
  },
  contentLabel: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  contentText: {
    margin: 0,
    fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
    fontSize: 16,
    lineHeight: 1.9,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    color: "#1f2937",
    letterSpacing: 0.3,
  },

  // Tip section
  tipSection: {
    borderRadius: 10,
    padding: 16,
    border: "1.5px solid #fde68a",
    marginBottom: 20,
    maxWidth: 680,
  },

  // Prev/Next navigation
  lessonNav: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 24,
    paddingTop: 16,
    borderTop: "1.5px solid #e5e7eb",
  },
  navButton: {
    flex: 1,
    padding: "12px 16px",
    borderRadius: 10,
    border: "1.5px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left",
    transition: "all 0.2s",
  },
  navButtonRight: { textAlign: "right" },
  navButtonDisabled: {
    opacity: 0.4,
    cursor: "not-allowed",
  },
  navLabel: { fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" },
  navTitle: { fontSize: 14, fontWeight: 600, color: "#1a1a2e", marginTop: 4 },

  // Flashcard grid
  flashcardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 14,
    marginBottom: 16,
  },

  // Reading time badge
  readingTime: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "3px 10px",
    background: "#f3f4f6",
    borderRadius: 12,
    fontSize: 12,
    color: "#6b7280",
  },
};

export default function StudyView({
  section,
  topic,
  sub,
  activeTopic,
  activeSub,
  isCompleted,
  currentTopicStats,
  studyMode,
  revealedCards,
  onBackToTopics,
  onBackToSubtopic,
  onSelectSubTopic,
  onSetMode,
  onToggleReveal,
  onToggleComplete,
  onToggleBookmark,
  onTrackEvent,
}) {
  const [activeSection, setActiveSection] = useState(null);

  const readingMinutes = useMemo(() => {
    if (!sub) return 0;
    return estimateReadingTime(sub.quick, sub.easy, sub.medium, sub.hard, sub.tip);
  }, [sub]);

  const { prev: prevLesson, next: nextLesson } = useMemo(() => {
    if (!section || !topic || !sub) return { prev: null, next: null };
    return getAdjacentLessons(section, topic, sub.id);
  }, [section, topic, sub]);

  const handlePrevNext = useCallback((lesson) => {
    if (!lesson) return;
    const hash = `#/study/${lesson.sectionId}/${lesson.topicId}/${lesson.id}`;
    window.location.hash = hash;
  }, []);

  const handleSelectTopic = (topicId) => {
    onBackToTopics(topicId);
  };

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById("lesson-section-" + sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // ──── Section Header ────
  const renderSectionHeader = () => (
    <div style={{ ...styles.sectionHeader, background: section.bg, border: `1.5px solid ${section.border}` }}>
      <div style={{ ...styles.sectionLabel, color: section.color }}>{section.label} — {section.fullTitle}</div>
      <div style={{ ...styles.sectionMeta, color: section.lightColor }}>
        คะแนนเต็ม {section.score} คะแนน · เกณฑ์ผ่าน 60% ({section.score * 0.6} คะแนน)
      </div>
    </div>
  );

  // ──── Topic List ────
  const renderTopicList = () => (
    <div style={styles.topicList}>
      {section.topics.map((t) => (
        <TopicCard
          key={t.id}
          topic={t}
          section={section}
          isCompleted={(subId) => isCompleted(section.id, t.id, subId)}
          onClick={() => handleSelectTopic(t.id)}
        />
      ))}
    </div>
  );

  // ──── Subtopic List ────
  const renderSubtopicList = () => (
    <div>
      <button onClick={() => onBackToTopics(null)} style={{ ...styles.backBtn, color: section.color }}>
        ← กลับ
      </button>
      <div style={{ ...styles.topicHeader, color: section.color }}>{topic.icon} {topic.title}</div>

      {currentTopicStats && (
        <div style={{ ...styles.progressCard, background: section.bg, border: `1.5px solid ${section.border}` }}>
          <div style={styles.progressRow}>
            <span style={{ ...styles.progressStat, color: section.color }}>{currentTopicStats.percent}%</span>
            <span style={{ fontSize: 13, color: section.lightColor }}>
              {currentTopicStats.completed}/{currentTopicStats.total} หัวข้อย่อย
            </span>
          </div>
          <div style={{ ...styles.progressBar, background: section.border }}>
            <div style={{ ...styles.progressFill, width: `${currentTopicStats.percent}%`, background: section.color }} />
          </div>
        </div>
      )}

      <button
        onClick={() => {
          window.location.hash = `#/quiz?mode=chapter&subject=${section.id}&chapter=${topic.id}`;
        }}
        style={{ ...styles.quizBtn, border: `1.5px solid ${section.color}`, background: section.bg, color: section.color }}
      >
        📝 ทำแบบทดสอบสำหรับบทเรียนนี้ ({topic.title})
      </button>

      {topic.subtopics.map((s) => (
        <div
          key={s.id}
          onClick={() => { onSelectSubTopic(s.id); onTrackEvent("open_subtopic", { section: section.id, topic: topic.id, sub: s.id }); }}
          style={styles.subItem}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = section.color; e.currentTarget.style.background = section.bg; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.background = "white"; }}
        >
          <div style={styles.subTitle}>{s.title}</div>
          <div style={styles.subHint}>แตะเพื่ออ่าน →</div>
        </div>
      ))}
    </div>
  );

  // ──── Content Section ────
  const renderContentSection = (id, label, text, bg, accent, border) => {
    if (!text) return null;
    return (
      <div
        id={"lesson-section-" + id}
        style={{ ...styles.contentSection, background: bg, border: `1.5px solid ${border || accent}` }}
      >
        <div style={{ ...styles.contentLabel, color: accent }}>{label}</div>
        <div style={styles.contentText}>{text}</div>
      </div>
    );
  };

  // ──── Sticky Nav ────
  const sections = [
    { id: "quick", label: "Quick", color: "#2563eb", bg: "#e0f2fe" },
    { id: "easy", label: "พื้นฐาน", color: "#16a34a", bg: "#dcfce7" },
    { id: "medium", label: "ออกสอบ", color: "#d97706", bg: "#fef3c7" },
    { id: "hard", label: "จุดสับสน", color: "#dc2626", bg: "#fce7f3" },
    { id: "tip", label: "เทคนิค", color: "#7c3aed", bg: "#f3e8ff" },
  ];

  const renderStickyNav = () => (
    <div style={styles.stickyNav}>
      {sections.map((s) => {
        const hasContent = sub && sub[s.id];
        const isActive = activeSection === s.id;
        return (
          <button
            key={s.id}
            onClick={() => scrollToSection(s.id)}
            style={{
              ...styles.navDot,
              borderColor: hasContent ? s.color : "transparent",
              background: isActive ? s.color : (hasContent ? s.bg : "#f9fafb"),
              color: isActive ? "white" : (hasContent ? s.color : "#d1d5db"),
              cursor: hasContent ? "pointer" : "default",
              opacity: hasContent ? 1 : 0.4,
            }}
            aria-label={`ไปยังส่วน ${s.label}`}
            disabled={!hasContent}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );

  // ──── Prev/Next Nav ────
  const renderLessonNav = () => (
    <div style={styles.lessonNav}>
      <div
        style={{ ...styles.navButton, ...(prevLesson ? {} : styles.navButtonDisabled) }}
        onClick={() => handlePrevNext(prevLesson)}
        role="button"
        tabIndex={prevLesson ? 0 : -1}
        aria-label={prevLesson ? `บทก่อนหน้า: ${prevLesson.title}` : "ไม่มีบทก่อนหน้า"}
      >
        <div style={styles.navLabel}>← บทก่อนหน้า</div>
        <div style={styles.navTitle}>{prevLesson ? prevLesson.title : "—"}</div>
      </div>
      <div
        style={{ ...styles.navButton, ...styles.navButtonRight, ...(nextLesson ? {} : styles.navButtonDisabled) }}
        onClick={() => handlePrevNext(nextLesson)}
        role="button"
        tabIndex={nextLesson ? 0 : -1}
        aria-label={nextLesson ? `บทถัดไป: ${nextLesson.title}` : "ไม่มีบทถัดไป"}
      >
        <div style={styles.navLabel}>บทถัดไป →</div>
        <div style={styles.navTitle}>{nextLesson ? nextLesson.title : "—"}</div>
      </div>
    </div>
  );

  // ──── Lesson Detail (active sub) ────
  if (activeSub && sub) {
    return (
      <div style={styles.container}>
        <button onClick={() => onBackToSubtopic()} style={{ ...styles.backBtn, color: section.color }}>
          ← กลับ
        </button>

        {/* Lesson Header */}
        <div style={styles.lessonHeader}>
          <h2 style={styles.lessonTitle}>{sub.title}</h2>
          <div style={styles.lessonMeta}>
            <span style={styles.readingTime}>⏱ อ่านประมาณ {readingMinutes} นาที</span>
            <span style={{ ...styles.metaBadge, background: section.bg, color: section.color }}>
              {topic.title}
            </span>
            <span style={{ ...styles.metaBadge, background: "#f3f4f6", color: "#6b7280" }}>
              {section.label}
            </span>
          </div>

          {/* Toolbar */}
          <div style={styles.toolbar}>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => onSetMode("normal")}
                style={{ ...styles.modeBtn, ...(studyMode === "normal" ? styles.modeBtnActive : {}) }}
              >
                📖 อ่าน
              </button>
              <button
                onClick={() => onSetMode("flashcard")}
                style={{ ...styles.modeBtn, ...(studyMode === "flashcard" ? styles.modeBtnActive : {}) }}
              >
                🃏 Flashcard
              </button>
            </div>
            <div style={styles.toolbarActions}>
              <BookmarkButton
                isBookmarked={isBookmarked(section.id, topic.id, sub.id)}
                onClick={() => onToggleBookmark(section.id, topic.id, sub.id)}
              />
              <button
                onClick={() => onToggleComplete(section.id, topic.id, sub.id)}
                style={{
                  ...styles.completeBtn,
                  background: isCompleted(section.id, topic.id, sub.id) ? "#dcfce7" : "#f3f4f6",
                  color: isCompleted(section.id, topic.id, sub.id) ? "#16a34a" : "#6b7280",
                }}
              >
                {isCompleted(section.id, topic.id, sub.id) ? "✅ เรียนแล้ว" : "○ ยังไม่เรียน"}
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Section Navigation */}
        {studyMode === "normal" && renderStickyNav()}

        {/* Content */}
        {studyMode === "flashcard" ? (
          <div style={styles.flashcardGrid}>
            {STUDY_CARDS.map((card) => {
              const isRevealed = !!revealedCards[card.id];
              return (
                <button
                  key={card.id}
                  className={isRevealed ? "flashcard flashcard--revealed" : "flashcard"}
                  onClick={() => onToggleReveal(card.id)}
                  type="button"
                  style={{ "--card-accent": card.accent }}
                >
                  <span className="flashcard__label">{card.label}</span>
                  <span className="flashcard__question">ลองทวน: {card.label} ของหัวข้อนี้คืออะไร?</span>
                  <span className="flashcard__answer">
                    {isRevealed ? sub[card.field] : "แตะเพื่อเปิดคำตอบ"}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            {renderContentSection("quick", "📌 สรุปกระชับ", sub.quick, section.bg, section.color, section.border)}
            {renderContentSection("easy", "🟢 พื้นฐาน", sub.easy, "#f0fdf4", "#16a34a", "#bbf7d0")}
            {renderContentSection("medium", "🟡 มาตราสำคัญ + ออกสอบบ่อย", sub.medium, "#fffbeb", "#d97706", "#fde68a")}
            {renderContentSection("hard", "🔴 จุดสับสน + ข้อยกเว้น", sub.hard, "#fef2f2", "#dc2626", "#fecaca")}

            {sub.tip && (
              <div style={styles.tipSection} id="lesson-section-tip">
                <div style={{ ...styles.contentLabel, color: "#92400e" }}>💡 เทคนิคจำ</div>
                <div style={styles.contentText}>{sub.tip}</div>
              </div>
            )}
          </div>
        )}

        {/* Previous / Next Navigation */}
        {renderLessonNav()}
      </div>
    );
  }

  // ──── Topic List View ────
  return (
    <div style={styles.container}>
      {renderSectionHeader()}
      {!activeTopic && renderTopicList()}
      {activeTopic && topic && !activeSub && renderSubtopicList()}
    </div>
  );
}