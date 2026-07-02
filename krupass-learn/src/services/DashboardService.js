/**
 * DashboardService
 *
 * Aggregates data from multiple services to provide analytics.
 * Keeps all calculations in the service layer.
 *
 * Data Sources:
 * - ProgressService: completion stats, study time
 * - QuizService: quiz history, scores
 * - BookmarkService: bookmarked lessons
 * - ContentService: total content available
 */

import progressService from "./ProgressService";
import quizService from "./QuizService";
import bookmarkService from "./BookmarkService";
import contentService from "./ContentService";

class DashboardService {
  /**
   * Get overall learning progress.
   * @returns {{ percentage: number, completed: number, total: number }}
   */
  getOverallProgress() {
    const sections = contentService.getSubjects();
    let totalLessons = 0;
    let completedLessons = 0;

    sections.forEach((section) => {
      section.topics.forEach((topic) => {
        topic.subtopics.forEach((sub) => {
          totalLessons++;
          if (progressService.isCompleted(section.id, topic.id, sub.id)) {
            completedLessons++;
          }
        });
      });
    });

    const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return { percentage, completed: completedLessons, total: totalLessons };
  }

  /**
   * Get progress by subject.
   * @returns {Array<{ id: string, title: string, percentage: number, completed: number, total: number }>}
   */
  getSubjectProgress() {
    const sections = contentService.getSubjects();
    return sections.map((section) => {
      let total = 0;
      let completed = 0;

      section.topics.forEach((topic) => {
        topic.subtopics.forEach((sub) => {
          total++;
          if (progressService.isCompleted(section.id, topic.id, sub.id)) {
            completed++;
          }
        });
      });

      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        id: section.id,
        title: section.title,
        percentage,
        completed,
        total,
      };
    });
  }

  /**
   * Get progress by chapter.
   * @returns {Array<{ sectionId: string, sectionTitle: string, topicId: string, topicTitle: string, percentage: number, completed: number, total: number }>}
   */
  getChapterProgress() {
    const sections = contentService.getSubjects();
    const chapters = [];

    sections.forEach((section) => {
      section.topics.forEach((topic) => {
        let total = 0;
        let completed = 0;

        topic.subtopics.forEach((sub) => {
          total++;
          if (progressService.isCompleted(section.id, topic.id, sub.id)) {
            completed++;
          }
        });

        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        chapters.push({
          sectionId: section.id,
          sectionTitle: section.title,
          topicId: topic.id,
          topicTitle: topic.title,
          percentage,
          completed,
          total,
        });
      });
    });

    return chapters;
  }

  /**
   * Get quiz statistics.
   * @returns {{ total: number, averageScore: number, totalQuestions: number, totalCorrect: number }}
   */
  getQuizStats() {
    const history = quizService.getHistory();
    const total = history.length;

    if (total === 0) {
      return { total: 0, averageScore: 0, totalQuestions: 0, totalCorrect: 0 };
    }

    const totalScore = history.reduce((sum, result) => sum + result.score.percentage, 0);
    const averageScore = Math.round(totalScore / total);
    const totalQuestions = history.reduce((sum, result) => sum + result.totalQuestions, 0);
    const totalCorrect = history.reduce((sum, result) => sum + result.score.correct, 0);

    return { total, averageScore, totalQuestions, totalCorrect };
  }

  /**
   * Get weakest topics (lowest completion %).
   * @param {number} limit
   * @returns {Array<{ sectionId: string, sectionTitle: string, topicId: string, topicTitle: string, percentage: number }>}
   */
  getWeakTopics(limit = 5) {
    const chapters = this.getChapterProgress();
    return chapters
      .filter((ch) => ch.total > 0)
      .sort((a, b) => a.percentage - b.percentage)
      .slice(0, limit)
      .map((ch) => ({
        sectionId: ch.sectionId,
        sectionTitle: ch.sectionTitle,
        topicId: ch.topicId,
        topicTitle: ch.topicTitle,
        percentage: ch.percentage,
      }));
  }

  /**
   * Get weakest subjects (lowest completion %).
   * @param {number} limit
   * @returns {Array<{ id: string, title: string, percentage: number }>}
   */
  getWeakSubjects(limit = 3) {
    const subjects = this.getSubjectProgress();
    return subjects
      .filter((s) => s.total > 0)
      .sort((a, b) => a.percentage - b.percentage)
      .slice(0, limit);
  }

  /**
   * Get recently studied lessons.
   * @param {number} limit
   * @returns {Array<{ sectionId: string, topicId: string, subId: string, timestamp: number }>}
   */
  getRecentActivity(limit = 10) {
    const progress = progressService.getProgress();
    const activities = Object.entries(progress)
      .filter(([, data]) => data.completed)
      .map(([key, data]) => {
        const [sectionId, topicId, subId] = key.split(":");
        return {
          sectionId,
          topicId,
          subId,
          timestamp: data.timestamp || 0,
        };
      })
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);

    return activities;
  }

  /**
   * Get recent quiz history.
   * @param {number} limit
   * @returns {Array}
   */
  getRecentQuizzes(limit = 5) {
    const history = quizService.getHistory();
    return history.slice(0, limit);
  }

  /**
   * Calculate study streak (consecutive days).
   * @returns {number}
   */
  getStudyStreak() {
    const progress = progressService.getProgress();
    const dates = new Set();

    Object.values(progress).forEach((data) => {
      if (data.completed && data.timestamp) {
        const date = new Date(data.timestamp).toDateString();
        dates.add(date);
      }
    });

    if (dates.size === 0) return 0;

    const sortedDates = Array.from(dates)
      .map((d) => new Date(d))
      .sort((a, b) => b - a);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if studied today or yesterday
    const mostRecent = sortedDates[0];
    const mostRecentDate = new Date(mostRecent);
    mostRecentDate.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - mostRecentDate) / (1000 * 60 * 60 * 24));

    if (diffDays > 1) return 0; // Streak broken

    let streak = 1;
    for (let i = 0; i < sortedDates.length - 1; i++) {
      const current = new Date(sortedDates[i]);
      const next = new Date(sortedDates[i + 1]);
      current.setHours(0, 0, 0, 0);
      next.setHours(0, 0, 0, 0);

      const diff = Math.floor((current - next) / (1000 * 60 * 60 * 24));
      if (diff === 1) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Estimate completion date based on current pace.
   * @returns {{ date: string | null, daysRemaining: number | null }}
   */
  getEstimatedCompletion() {
    const overall = this.getOverallProgress();
    if (overall.percentage >= 100) {
      return { date: "เสร็จแล้ว!", daysRemaining: 0 };
    }

    const progress = progressService.getProgress();
    const completedDates = Object.values(progress)
      .filter((d) => d.completed && d.timestamp)
      .map((d) => new Date(d.timestamp).toDateString());

    if (completedDates.length < 2) {
      return { date: null, daysRemaining: null };
    }

    // Calculate average lessons per day
    const uniqueDates = [...new Set(completedDates)].sort();
    const totalDays = uniqueDates.length;
    const lessonsPerDay = completedDates.length / totalDays;

    if (lessonsPerDay === 0) {
      return { date: null, daysRemaining: null };
    }

    const remainingLessons = overall.total - overall.completed;
    const daysRemaining = Math.ceil(remainingLessons / lessonsPerDay);

    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + daysRemaining);

    return {
      date: estimatedDate.toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      daysRemaining,
    };
  }

  /**
   * Get recommended next lesson.
   * @returns {{ sectionId: string, topicId: string, subId: string, title: string } | null}
   */
  getNextLessonRecommendation() {
    const sections = contentService.getSubjects();

    for (const section of sections) {
      for (const topic of section.topics) {
        for (const sub of topic.subtopics) {
          if (!progressService.isCompleted(section.id, topic.id, sub.id)) {
            return {
              sectionId: section.id,
              topicId: topic.id,
              subId: sub.id,
              title: sub.title || sub.id,
            };
          }
        }
      }
    }

    return null;
  }

  /**
   * Get recommended next quiz.
   * @returns {{ mode: string, subjectId: string, chapterId: string | null } | null}
   */
  getNextQuizRecommendation() {
    const weakTopics = this.getWeakTopics(1);
    if (weakTopics.length > 0) {
      return {
        mode: "chapter",
        subjectId: weakTopics[0].sectionId,
        chapterId: weakTopics[0].topicId,
        reason: `บทที่คุณทำได้น้อยที่สุด (${weakTopics[0].percentage}%)`,
      };
    }

    const overall = this.getOverallProgress();
    if (overall.percentage < 30) {
      return {
        mode: "random",
        subjectId: "gor",
        chapterId: null,
        reason: "เริ่มทดสอบแบบสุ่มเพื่อประเมินความรู้",
      };
    }

    return null;
  }

  /**
   * Get bookmarked lessons count.
   * @returns {number}
   */
  getBookmarkedCount() {
    const bookmarks = bookmarkService.getAll();
    return bookmarks.length;
  }

  /**
   * Get full dashboard data.
   * @returns {object}
   */
  getFullDashboard() {
    return {
      overall: this.getOverallProgress(),
      subjects: this.getSubjectProgress(),
      chapters: this.getChapterProgress(),
      quizStats: this.getQuizStats(),
      weakTopics: this.getWeakTopics(),
      weakSubjects: this.getWeakSubjects(),
      recentActivity: this.getRecentActivity(),
      recentQuizzes: this.getRecentQuizzes(),
      studyStreak: this.getStudyStreak(),
      estimatedCompletion: this.getEstimatedCompletion(),
      nextLesson: this.getNextLessonRecommendation(),
      nextQuiz: this.getNextQuizRecommendation(),
      bookmarkedCount: this.getBookmarkedCount(),
    };
  }
}

// Singleton instance
const dashboardService = new DashboardService();
export default dashboardService;