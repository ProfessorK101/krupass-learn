/**
 * RecommendationService
 *
 * Adaptive learning & recommendation engine.
 * Aggregates data from existing services to generate personalized
 * study recommendations with priority scoring.
 *
 * Data Sources (no duplication):
 * - DashboardService: progress, weak topics, study streak, next lesson/quiz
 * - QuizService: quiz history, wrong answers
 * - MockExamService: exam history, stats
 * - BookmarkService: saved bookmarks
 * - ProgressService: completion timestamps
 *
 * Milestone 13 — Adaptive Learning & Recommendation Engine
 */

import dashboardService from "./DashboardService.js";
import quizService from "./QuizService.js";
import mockExamService from "./MockExamService.js";
import bookmarkService from "./BookmarkService.js";
import progressService from "./ProgressService.js";
import contentService from "./ContentService.js";

const STORAGE_PREFIX = "kp_recommendation_";
const STORAGE_HISTORY = STORAGE_PREFIX + "history";

// Priority levels
const PRIORITY = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

// Recommendation types
const REC_TYPE = {
  CONTINUE_LEARNING: "Continue Learning",
  REVIEW_WEAK: "Review Weak Topics",
  RETRY_WRONG: "Retry Wrong Questions",
  MOCK_EXAM: "Mock Exam Suggestion",
  REVISION: "Revision Reminder",
};

class RecommendationService {
  /**
   * Get learner profile summary.
   * @returns {object}
   */
  getProfile() {
    const overall = dashboardService.getOverallProgress();
    const quizStats = dashboardService.getQuizStats();
    const examStats = mockExamService.getExamStats();
    const studyStreak = dashboardService.getStudyStreak();
    const weakTopics = dashboardService.getWeakTopics(5);
    const bookmarkCount = bookmarkService.getAll().length;
    const estimatedCompletion = dashboardService.getEstimatedCompletion();

    return {
      overallProgress: overall,
      quizStats,
      examStats,
      studyStreak,
      weakTopics,
      bookmarkCount,
      estimatedCompletion,
      totalLessonsCompleted: overall.completed,
      totalLessons: overall.total,
    };
  }

  /**
   * Get next lesson recommendation.
   * @returns {{ type: string, action: string, priority: string, data: object, reason: string } | null}
   */
  getNextLesson() {
    const nextLesson = dashboardService.getNextLessonRecommendation();
    if (!nextLesson) {
      return null;
    }

    // Determine priority based on overall progress
    const overall = dashboardService.getOverallProgress();
    let priority = PRIORITY.LOW;
    if (overall.percentage < 30) {
      priority = PRIORITY.CRITICAL;
    } else if (overall.percentage < 60) {
      priority = PRIORITY.HIGH;
    } else if (overall.percentage < 80) {
      priority = PRIORITY.MEDIUM;
    }

    // Get subject title
    const subject = contentService.getSubjectById(nextLesson.sectionId);
    const subjectTitle = subject ? subject.title || subject.label : nextLesson.sectionId;

    return {
      type: REC_TYPE.CONTINUE_LEARNING,
      action: "study",
      priority,
      data: {
        sectionId: nextLesson.sectionId,
        topicId: nextLesson.topicId,
        subId: nextLesson.subId,
        title: nextLesson.title,
        subjectTitle,
      },
      reason: `เรียนต่อ "${nextLesson.title}" (${subjectTitle})`,
      estimatedMinutes: 15,
    };
  }

  /**
   * Get next quiz recommendation based on weak areas.
   * @returns {{ type: string, action: string, priority: string, data: object, reason: string } | null}
   */
  getNextQuiz() {
    const nextQuiz = dashboardService.getNextQuizRecommendation();
    if (!nextQuiz) {
      // If all topics are completed, suggest a full review quiz
      const overall = dashboardService.getOverallProgress();
      if (overall.percentage >= 100) {
        return {
          type: REC_TYPE.REVISION,
          action: "quiz",
          priority: PRIORITY.MEDIUM,
          data: { mode: "random", subjectId: "gor", chapterId: null },
          reason: "คุณเรียนครบทุกบทแล้ว! ทดสอบความรู้แบบสุ่มเพื่อทบทวน",
          estimatedMinutes: 10,
        };
      }
      return null;
    }

    // Determine priority
    const weakTopics = dashboardService.getWeakTopics(1);
    let priority = PRIORITY.LOW;
    if (weakTopics.length > 0) {
      if (weakTopics[0].percentage < 30) {
        priority = PRIORITY.CRITICAL;
      } else if (weakTopics[0].percentage < 50) {
        priority = PRIORITY.HIGH;
      } else {
        priority = PRIORITY.MEDIUM;
      }
    }

    return {
      type: REC_TYPE.CONTINUE_LEARNING,
      action: "quiz",
      priority,
      data: {
        mode: nextQuiz.mode,
        subjectId: nextQuiz.subjectId,
        chapterId: nextQuiz.chapterId,
      },
      reason: nextQuiz.reason || "ทำแบบทดสอบเพื่อวัดความเข้าใจ",
      estimatedMinutes: 10,
    };
  }

  /**
   * Get next mock exam suggestion.
   * @returns {{ type: string, action: string, priority: string, data: object, reason: string } | null}
   */
  getNextMockExam() {
    const quizStats = dashboardService.getQuizStats();
    const examStats = mockExamService.getExamStats();
    const weakTopics = dashboardService.getWeakTopics(3);
    const overall = dashboardService.getOverallProgress();

    // Only suggest mock exam if learner has quiz experience
    if (quizStats.total < 2) {
      return null;
    }

    // Suggest if quiz average > 60% and no recent exam
    const hasRecentExam = examStats.totalExams > 0 && examStats.averagePercentage > 0;
    const quizReady = quizStats.averageScore >= 60;
    const progressReady = overall.percentage >= 50;

    let preset = "ภาค ก";
    let reason = "";
    let priority;

    if (quizReady && progressReady && !hasRecentExam) {
      priority = PRIORITY.HIGH;
      reason = "คุณพร้อมสำหรับการสอบจำลอง! ทดสอบความพร้อมก่อนสอบจริง";
    } else if (quizReady && progressReady) {
      priority = PRIORITY.MEDIUM;
      reason = "ลองทำข้อสอบจำลองเพื่อประเมินความพร้อม";
    } else if (quizStats.averageScore >= 40) {
      priority = PRIORITY.LOW;
      reason = "เมื่อคุณพร้อมมากขึ้น ลองทำข้อสอบจำลอง";
    } else {
      return null;
    }

    // Pick the subject with weakest progress
    if (weakTopics.length > 0) {
      preset = weakTopics[0].sectionId === "gor" ? "ภาค ก" : "ภาค ข";
    }

    return {
      type: REC_TYPE.MOCK_EXAM,
      action: "mock-exam",
      priority,
      data: { preset },
      reason,
      estimatedMinutes: 90,
    };
  }

  /**
   * Get review recommendation for wrong questions.
   * @returns {{ type: string, action: string, priority: string, data: object, reason: string } | null}
   */
  getReviewRecommendation() {
    // Get wrong answers from quiz history
    const quizHistory = quizService.getHistory();
    const wrongQuestions = [];
    const wrongTopicIds = new Set();

    quizHistory.forEach((quiz) => {
      if (quiz.wrongAnswers && quiz.wrongAnswers.length > 0) {
        quiz.wrongAnswers.forEach((wa) => {
          wrongQuestions.push(wa);
          if (wa.question && wa.question.topicId) {
            wrongTopicIds.add(wa.question.topicId);
          }
        });
      }
    });

    // Get wrong answers from mock exams
    const examHistory = mockExamService.getExamHistory();
    examHistory.forEach((exam) => {
      if (exam.result && exam.result.wrongAnswers) {
        exam.result.wrongAnswers.forEach((wa) => {
          wrongQuestions.push(wa);
          if (wa.question && wa.question.chapter) {
            wrongTopicIds.add(wa.question.chapter);
          }
        });
      }
    });

    if (wrongQuestions.length === 0) {
      return null;
    }

    let priority = PRIORITY.LOW;
    if (wrongQuestions.length >= 10) {
      priority = PRIORITY.CRITICAL;
    } else if (wrongQuestions.length >= 5) {
      priority = PRIORITY.HIGH;
    } else if (wrongQuestions.length >= 2) {
      priority = PRIORITY.MEDIUM;
    }

    return {
      type: REC_TYPE.RETRY_WRONG,
      action: "review",
      priority,
      data: {
        wrongCount: wrongQuestions.length,
        topicCount: wrongTopicIds.size,
        topicIds: Array.from(wrongTopicIds),
      },
      reason: `คุณมีข้อที่ทำผิด ${wrongQuestions.length} ข้อ จาก ${wrongTopicIds.size} หัวข้อ — ควรกลับมาทบทวน`,
      estimatedMinutes: Math.min(wrongQuestions.length * 2, 30),
    };
  }

  /**
   * Get revision reminder (topics not reviewed in 7+ days).
   * @returns {{ type: string, action: string, priority: string, data: object, reason: string } | null}
   */
  getRevisionReminder() {
    const progress = progressService.getProgress();
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const staleTopics = [];

    // Group completed lessons by topic and check timestamps
    const topicLastReviewed = {};

    Object.entries(progress).forEach(([key, data]) => {
      if (data.completed && data.timestamp) {
        const parts = key.split(":");
        if (parts.length >= 2) {
          const topicKey = `${parts[0]}:${parts[1]}`;
          if (!topicLastReviewed[topicKey] || data.timestamp > topicLastReviewed[topicKey]) {
            topicLastReviewed[topicKey] = data.timestamp;
          }
        }
      }
    });

    Object.entries(topicLastReviewed).forEach(([topicKey, timestamp]) => {
      if (timestamp < sevenDaysAgo) {
        const [sectionId, topicId] = topicKey.split(":");
        const subject = contentService.getSubjectById(sectionId);
        let topicTitle = topicId;
        if (subject) {
          const topic = subject.topics.find((t) => t.id === topicId);
          if (topic) topicTitle = topic.title;
        }
        staleTopics.push({
          sectionId,
          topicId,
          topicTitle,
          lastReviewed: timestamp,
          daysAgo: Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24)),
        });
      }
    });

    if (staleTopics.length === 0) {
      return null;
    }

    // Only show top 3 stale topics
    const topStale = staleTopics.slice(0, 3);
    const maxDays = Math.max(...topStale.map((t) => t.daysAgo));

    let priority = PRIORITY.LOW;
    if (maxDays >= 14) {
      priority = PRIORITY.HIGH;
    } else if (maxDays >= 7) {
      priority = PRIORITY.MEDIUM;
    }

    return {
      type: REC_TYPE.REVISION,
      action: "study",
      priority,
      data: {
        staleTopics: topStale,
        totalStale: staleTopics.length,
      },
      reason: `คุณไม่ได้ทบทวน ${staleTopics.length} หัวข้อมาเกิน 7 วัน — ควรกลับมาทบทวนเพื่อความจำ`,
      estimatedMinutes: staleTopics.length * 10,
    };
  }

  /**
   * Generate a comprehensive daily study plan.
   * @returns {Array<{ type: string, action: string, priority: string, data: object, reason: string, estimatedMinutes: number }>}
   */
  getDailyPlan() {
    const recommendations = [];

    // Collect all recommendations
    const nextLesson = this.getNextLesson();
    if (nextLesson) recommendations.push(nextLesson);

    const nextQuiz = this.getNextQuiz();
    if (nextQuiz) recommendations.push(nextQuiz);

    const review = this.getReviewRecommendation();
    if (review) recommendations.push(review);

    const mockExam = this.getNextMockExam();
    if (mockExam) recommendations.push(mockExam);

    const revision = this.getRevisionReminder();
    if (revision) recommendations.push(revision);

    // Sort by priority (Critical first)
    const priorityOrder = [PRIORITY.CRITICAL, PRIORITY.HIGH, PRIORITY.MEDIUM, PRIORITY.LOW];
    recommendations.sort(
      (a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority)
    );

    // Calculate total time
    const totalMinutes = recommendations.reduce((sum, r) => sum + (r.estimatedMinutes || 0), 0);

    return {
      date: new Date().toISOString().split("T")[0],
      recommendations,
      totalMinutes,
      itemCount: recommendations.length,
    };
  }

  /**
   * Get all recommendations as a categorized list.
   * @returns {object}
   */
  getAllRecommendations() {
    return {
      profile: this.getProfile(),
      dailyPlan: this.getDailyPlan(),
      nextLesson: this.getNextLesson(),
      nextQuiz: this.getNextQuiz(),
      nextMockExam: this.getNextMockExam(),
      reviewRecommendation: this.getReviewRecommendation(),
      revisionReminder: this.getRevisionReminder(),
    };
  }

  // ──────────────────────────────────────────────
  //  History Management
  // ──────────────────────────────────────────────

  /**
   * Save recommendation history entry.
   * @param {object} entry
   */
  saveHistoryEntry(entry) {
    const history = this.getHistory();
    history.unshift({
      id: `rec_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...entry,
    });
    // Keep last 100 entries
    const trimmed = history.slice(0, 100);
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(trimmed));
    } catch (e) {
      console.warn("RecommendationService: failed to save history", e);
    }
  }

  /**
   * Get recommendation history.
   * @returns {Array}
   */
  getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /**
   * Clear recommendation history.
   */
  clearHistory() {
    try {
      localStorage.removeItem(STORAGE_HISTORY);
    } catch (e) {
      console.warn("RecommendationService: failed to clear history", e);
    }
  }
}

// Singleton instance
const recommendationService = new RecommendationService();
export default recommendationService;
export { PRIORITY, REC_TYPE };