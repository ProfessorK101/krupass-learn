/**
 * ProgressService
 *
 * Manages learning progress (completed lessons) persisted to localStorage.
 *
 * API:
 *   getProgress()              → Returns progress object { "gor:gor1:g1s1": true, ... }
 *   markCompleted(s, ch, l)    → Mark a lesson as completed
 *   markIncomplete(s, ch, l)   → Unmark a lesson
 *   toggleCompleted(s, ch, l)  → Toggle completion status
 *   isCompleted(s, ch, l)      → Check if a lesson is completed
 *   getChapterStats(s, ch)     → { total, completed, percent }
 *   getSubjectStats(s)         → { total, completed, percent } for entire subject
 *   resetAll()                 → Clear all progress
 */

const STORAGE_KEY = "kp_progress";

class ProgressService {
  /**
   * Load progress from localStorage.
   * @returns {object}
   */
  getProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn("ProgressService: failed to parse progress", e);
      return {};
    }
  }

  /**
   * Save progress to localStorage.
   * @param {object} progress
   */
  _save(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn("ProgressService: failed to save progress", e);
    }
  }

  /**
   * Build the storage key for a lesson.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   * @returns {string}
   */
  _key(sectionId, chapterId, lessonId) {
    return `${sectionId}:${chapterId}:${lessonId}`;
  }

  /**
   * Mark a lesson as completed.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   */
  markCompleted(sectionId, chapterId, lessonId) {
    const progress = this.getProgress();
    progress[this._key(sectionId, chapterId, lessonId)] = true;
    this._save(progress);
  }

  /**
   * Mark a lesson as incomplete.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   */
  markIncomplete(sectionId, chapterId, lessonId) {
    const progress = this.getProgress();
    delete progress[this._key(sectionId, chapterId, lessonId)];
    this._save(progress);
  }

  /**
   * Toggle completion status of a lesson.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   * @returns {boolean} New state (true = completed)
   */
  toggleCompleted(sectionId, chapterId, lessonId) {
    const progress = this.getProgress();
    const key = this._key(sectionId, chapterId, lessonId);

    if (progress[key]) {
      delete progress[key];
      this._save(progress);
      return false;
    } else {
      progress[key] = true;
      this._save(progress);
      return true;
    }
  }

  /**
   * Check if a lesson is completed.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   * @returns {boolean}
   */
  isCompleted(sectionId, chapterId, lessonId) {
    const progress = this.getProgress();
    return !!progress[this._key(sectionId, chapterId, lessonId)];
  }

  /**
   * Get stats for a specific chapter.
   * @param {object} chapter - Chapter object with subtopics array
   * @param {string} sectionId
   * @returns {{ total: number, completed: number, percent: number }}
   */
  getChapterStats(sectionId, chapter) {
    if (!chapter || !chapter.subtopics) {
      return { total: 0, completed: 0, percent: 0 };
    }
    const progress = this.getProgress();
    const total = chapter.subtopics.length;
    const completed = chapter.subtopics.filter((sub) =>
      !!progress[this._key(sectionId, chapter.id, sub.id)]
    ).length;
    const percent = total === 0 ? 0 : Math.max(0, Math.min(100, Math.round((completed / total) * 100)));
    return { total, completed, percent };
  }

  /**
   * Get stats for an entire subject.
   * @param {object} subject - Subject object with topics array
   * @returns {{ total: number, completed: number, percent: number }}
   */
  getSubjectStats(subject) {
    if (!subject || !subject.topics) {
      return { total: 0, completed: 0, percent: 0 };
    }
    const progress = this.getProgress();
    let total = 0;
    let completed = 0;

    subject.topics.forEach((chapter) => {
      if (chapter.subtopics) {
        total += chapter.subtopics.length;
        completed += chapter.subtopics.filter((sub) =>
          !!progress[this._key(subject.id, chapter.id, sub.id)]
        ).length;
      }
    });

    const percent = total === 0 ? 0 : Math.max(0, Math.min(100, Math.round((completed / total) * 100)));
    return { total, completed, percent };
  }

  /**
   * Reset all progress data.
   */
  resetAll() {
    this._save({});
  }
}

// Singleton instance
const progressService = new ProgressService();
export default progressService;