/**
 * QuestionBankService
 *
 * Scalable question bank system with advanced filtering and search.
 * Designed for future database and AI integration.
 *
 * Storage Strategy:
 * - Phase 1: localStorage (current)
 * - Phase 2: JSON files
 * - Phase 3: Supabase database
 *
 * Question Schema:
 * {
 *   id: string;
 *   subject: string;
 *   chapter: string;
 *   lesson: string;
 *   difficulty: "easy" | "medium" | "hard";
 *   year: number;
 *   exam: string;
 *   tags: string[];
 *   question: string;
 *   choices: string[];
 *   correctAnswer: string | number;
 *   explanation: string;
 *   references: string;
 *   images: string[];
 * }
 */

const STORAGE_KEY = "kp_question_bank";

class QuestionBankService {
  constructor() {
    this.questions = [];
    this._loadQuestions();
  }

  /**
   * Load questions from storage.
   * @private
   */
  _loadQuestions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.questions = raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn("QuestionBankService: failed to load questions", e);
      this.questions = [];
    }
  }

  /**
   * Save questions to storage.
   * @private
   */
  _saveQuestions() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.questions));
    } catch (e) {
      console.warn("QuestionBankService: failed to save questions", e);
    }
  }

  /**
   * Get question by ID.
   * @param {string} id
   * @returns {Question | null}
   */
  getQuestionById(id) {
    return this.questions.find((q) => q.id === id) || null;
  }

  /**
   * Get all questions.
   * @param {object} filters
   * @returns {Question[]}
   */
  getQuestions(filters = {}) {
    let results = [...this.questions];

    if (filters.subject) {
      results = results.filter((q) => q.subject === filters.subject);
    }

    if (filters.chapter) {
      results = results.filter((q) => q.chapter === filters.chapter);
    }

    if (filters.lesson) {
      results = results.filter((q) => q.lesson === filters.lesson);
    }

    if (filters.difficulty) {
      results = results.filter((q) => q.difficulty === filters.difficulty);
    }

    if (filters.tags && filters.tags.length > 0) {
      results = results.filter((q) => 
        filters.tags.some((tag) => q.tags && q.tags.includes(tag))
      );
    }

    if (filters.year) {
      results = results.filter((q) => q.year === filters.year);
    }

    if (filters.exam) {
      results = results.filter((q) => q.exam === filters.exam);
    }

    return results;
  }

  /**
   * Get questions by subject.
   * @param {string} subjectId
   * @returns {Question[]}
   */
  getQuestionsBySubject(subjectId) {
    return this.getQuestions({ subject: subjectId });
  }

  /**
   * Get questions by chapter.
   * @param {string} chapterId
   * @returns {Question[]}
   */
  getQuestionsByChapter(chapterId) {
    return this.getQuestions({ chapter: chapterId });
  }

  /**
   * Get questions by difficulty.
   * @param {string} difficulty
   * @returns {Question[]}
   */
  getQuestionsByDifficulty(difficulty) {
    return this.getQuestions({ difficulty });
  }

  /**
   * Get questions by tag.
   * @param {string} tag
   * @returns {Question[]}
   */
  getQuestionsByTag(tag) {
    return this.getQuestions({ tags: [tag] });
  }

  /**
   * Search questions by text query.
   * Searches in question text, choices, and explanation.
   * @param {string} query
   * @returns {Question[]}
   */
  searchQuestions(query) {
    if (!query || query.trim() === "") {
      return this.questions;
    }

    const lowerQuery = query.toLowerCase().trim();

    return this.questions.filter((q) => {
      const searchFields = [
        q.question,
        q.explanation,
        q.references,
        ...(q.choices || []),
        ...(q.tags || []),
      ].join(" ").toLowerCase();

      return searchFields.includes(lowerQuery);
    });
  }

  /**
   * Get random questions.
   * @param {number} limit
   * @param {object} filters
   * @returns {Question[]}
   */
  getRandomQuestions(limit = 10, filters = {}) {
    const filtered = this.getQuestions(filters);
    const shuffled = this._shuffle(filtered);
    return shuffled.slice(0, limit);
  }

  /**
   * Get wrong questions from quiz history.
   * @returns {Question[]}
   */
  getWrongQuestions() {
    try {
      const quizHistory = JSON.parse(localStorage.getItem("kp_quiz_history") || "[]");
      const wrongQuestionIds = new Set();

      quizHistory.forEach((quiz) => {
        if (quiz.wrongAnswers) {
          quiz.wrongAnswers.forEach((wa) => {
            wrongQuestionIds.add(wa.question.id);
          });
        }
      });

      return this.questions.filter((q) => wrongQuestionIds.has(q.id));
    } catch (e) {
      console.warn("QuestionBankService: failed to get wrong questions", e);
      return [];
    }
  }

  /**
   * Get bookmarked questions.
   * @returns {Question[]}
   */
  getBookmarkedQuestions() {
    try {
      const bookmarks = JSON.parse(localStorage.getItem("kp_quiz_bookmarks") || "{}");
      const bookmarkedIds = Object.keys(bookmarks).filter((id) => bookmarks[id]);

      return this.questions.filter((q) => bookmarkedIds.includes(q.id));
    } catch (e) {
      console.warn("QuestionBankService: failed to get bookmarked questions", e);
      return [];
    }
  }

  /**
   * Add a new question.
   * @param {Question} question
   * @returns {boolean}
   */
  addQuestion(question) {
    if (!question.id) {
      question.id = this._generateId();
    }

    this.questions.push(question);
    this._saveQuestions();
    return true;
  }

  /**
   * Add multiple questions (bulk import).
   * @param {Question[]} questions
   * @returns {number} Number of questions added
   */
  addQuestions(questions) {
    let added = 0;
    questions.forEach((q) => {
      if (!q.id) {
        q.id = this._generateId();
      }
      this.questions.push(q);
      added++;
    });
    this._saveQuestions();
    return added;
  }

  /**
   * Update a question.
   * @param {string} id
   * @param {object} updates
   * @returns {boolean}
   */
  updateQuestion(id, updates) {
    const index = this.questions.findIndex((q) => q.id === id);
    if (index === -1) return false;

    this.questions[index] = { ...this.questions[index], ...updates };
    this._saveQuestions();
    return true;
  }

  /**
   * Delete a question.
   * @param {string} id
   * @returns {boolean}
   */
  deleteQuestion(id) {
    const index = this.questions.findIndex((q) => q.id === id);
    if (index === -1) return false;

    this.questions.splice(index, 1);
    this._saveQuestions();
    return true;
  }

  /**
   * Get all unique tags.
   * @returns {string[]}
   */
  getAllTags() {
    const tags = new Set();
    this.questions.forEach((q) => {
      if (q.tags && Array.isArray(q.tags)) {
        q.tags.forEach((tag) => tags.add(tag));
      }
    });
    return Array.from(tags).sort();
  }

  /**
   * Get all unique subjects.
   * @returns {string[]}
   */
  getAllSubjects() {
    const subjects = new Set();
    this.questions.forEach((q) => {
      if (q.subject) subjects.add(q.subject);
    });
    return Array.from(subjects).sort();
  }

  /**
   * Get all unique chapters.
   * @returns {string[]}
   */
  getAllChapters() {
    const chapters = new Set();
    this.questions.forEach((q) => {
      if (q.chapter) chapters.add(q.chapter);
    });
    return Array.from(chapters).sort();
  }

  /**
   * Get all unique years.
   * @returns {number[]}
   */
  getAllYears() {
    const years = new Set();
    this.questions.forEach((q) => {
      if (q.year) years.add(q.year);
    });
    return Array.from(years).sort((a, b) => b - a);
  }

  /**
   * Get all unique exams.
   * @returns {string[]}
   */
  getAllExams() {
    const exams = new Set();
    this.questions.forEach((q) => {
      if (q.exam) exams.add(q.exam);
    });
    return Array.from(exams).sort();
  }

  /**
   * Get statistics about the question bank.
   * @returns {object}
   */
  getStats() {
    const stats = {
      total: this.questions.length,
      bySubject: {},
      byDifficulty: {},
      byYear: {},
      byExam: {},
      withImages: 0,
      withExplanation: 0,
    };

    this.questions.forEach((q) => {
      // By subject
      if (q.subject) {
        stats.bySubject[q.subject] = (stats.bySubject[q.subject] || 0) + 1;
      }

      // By difficulty
      if (q.difficulty) {
        stats.byDifficulty[q.difficulty] = (stats.byDifficulty[q.difficulty] || 0) + 1;
      }

      // By year
      if (q.year) {
        stats.byYear[q.year] = (stats.byYear[q.year] || 0) + 1;
      }

      // By exam
      if (q.exam) {
        stats.byExam[q.exam] = (stats.byExam[q.exam] || 0) + 1;
      }

      // With images
      if (q.images && q.images.length > 0) {
        stats.withImages++;
      }

      // With explanation
      if (q.explanation && q.explanation.trim() !== "") {
        stats.withExplanation++;
      }
    });

    return stats;
  }

  /**
   * Clear all questions (use with caution!).
   */
  clearAll() {
    this.questions = [];
    this._saveQuestions();
  }

  /**
   * Import questions from JSON.
   * @param {Question[]} questions
   * @returns {number} Number of questions imported
   */
  importFromJSON(questions) {
    return this.addQuestions(questions);
  }

  /**
   * Export questions to JSON.
   * @returns {Question[]}
   */
  exportToJSON() {
    return [...this.questions];
  }

  /**
   * Shuffle array (Fisher-Yates).
   * @private
   * @template T
   * @param {T[]} arr
   * @returns {T[]}
   */
  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /**
   * Generate unique ID.
   * @private
   * @returns {string}
   */
  _generateId() {
    return "q_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  }
}

// Singleton instance
const questionBankService = new QuestionBankService();
export default questionBankService;