/**
 * QuizService
 *
 * Manages quiz sessions, scoring, and history.
 * Stores results in localStorage.
 *
 * API:
 *   startQuiz(mode, subjectId, chapterId) → QuizSession
 *   getQuestion(sessionId, index) → Question
 *   submitAnswer(sessionId, questionId, answer) → Result
 *   calculateScore(sessionId) → Score
 *   getWrongAnswers(sessionId) → WrongAnswer[]
 *   retryWrongAnswers(sessionId) → QuizSession
 *   bookmarkQuestion(questionId) → void
 *   saveResult(result) → void
 *   getHistory() → Result[]
 */

const STORAGE_KEY = "kp_quiz_history";
const BOOKMARKS_KEY = "kp_quiz_bookmarks";

class QuizService {
  constructor() {
    this.sessions = new Map();
  }

  /**
   * Generate a unique session ID.
   * @returns {string}
   */
  _generateSessionId() {
    return "quiz_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Shuffle array (Fisher-Yates).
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
   * Extract questions from content based on mode.
   * @param {string} mode — "subject" | "chapter" | "random"
   * @param {string} subjectId
   * @param {string} chapterId
   * @param {number} limit — for random mode
   * @returns {Array}
   */
  async _getQuestions(mode, subjectId, chapterId, limit = 20) {
    const { default: contentService } = await import("./ContentService.js");
    const section = contentService.getSubjectById(subjectId);
    if (!section) return [];

    let questions = [];

    if (mode === "subject") {
      // All questions from all chapters in subject
      section.topics.forEach((topic) => {
        topic.subtopics.forEach((sub) => {
          if (sub.quick) questions.push({ ...sub.quick, topicId: topic.id, subId: sub.id });
          if (sub.easy) questions.push({ ...sub.easy, topicId: topic.id, subId: sub.id });
          if (sub.medium) questions.push({ ...sub.medium, topicId: topic.id, subId: sub.id });
          if (sub.hard) questions.push({ ...sub.hard, topicId: topic.id, subId: sub.id });
        });
      });
    } else if (mode === "chapter" && chapterId) {
      // Questions from specific chapter
      const topic = section.topics.find((t) => t.id === chapterId);
      if (topic) {
        topic.subtopics.forEach((sub) => {
          if (sub.quick) questions.push({ ...sub.quick, topicId: topic.id, subId: sub.id });
          if (sub.easy) questions.push({ ...sub.easy, topicId: topic.id, subId: sub.id });
          if (sub.medium) questions.push({ ...sub.medium, topicId: topic.id, subId: sub.id });
          if (sub.hard) questions.push({ ...sub.hard, topicId: topic.id, subId: sub.id });
        });
      }
    } else if (mode === "random") {
      // Random questions from entire subject
      const all = [];
      section.topics.forEach((topic) => {
        topic.subtopics.forEach((sub) => {
          if (sub.quick) all.push({ ...sub.quick, topicId: topic.id, subId: sub.id });
          if (sub.easy) all.push({ ...sub.easy, topicId: topic.id, subId: sub.id });
          if (sub.medium) all.push({ ...sub.medium, topicId: topic.id, subId: sub.id });
          if (sub.hard) all.push({ ...sub.hard, topicId: topic.id, subId: sub.id });
        });
      });
      questions = this._shuffle(all).slice(0, limit);
    }

    // Normalize questions to standard format
    return questions.map((q, idx) => ({
      id: q.id || `q_${mode}_${idx}`,
      type: q.type || "multiple_choice",
      question: q.question || q.content || "",
      options: q.options || [],
      correctAnswer: q.correctAnswer ?? q.answer ?? null,
      explanation: q.explanation || "",
      difficulty: q.difficulty || "medium",
      topicId: q.topicId,
      subId: q.subId,
    }));
  }

  /**
   * Start a new quiz session.
   * @param {string} mode — "subject" | "chapter" | "random"
   * @param {string} subjectId
   * @param {string} chapterId
   * @param {number} limit — for random mode
   * @returns {QuizSession}
   */
  async startQuiz(mode, subjectId, chapterId, limit = 20) {
    const sessionId = this._generateSessionId();
    const questions = await this._getQuestions(mode, subjectId, chapterId, limit);

    if (questions.length === 0) {
      throw new Error("No questions found for the selected mode");
    }

    const session = {
      id: sessionId,
      mode,
      subjectId,
      chapterId,
      questions,
      currentIndex: 0,
      answers: {}, // { questionId: answer }
      startTime: Date.now(),
      endTime: null,
      completed: false,
      score: null,
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get current question.
   * @param {string} sessionId
   * @returns {Question}
   */
  getQuestion(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");
    return session.questions[session.currentIndex];
  }

  /**
   * Submit answer for current question.
   * @param {string} sessionId
   * @param {string} questionId
   * @param {*} answer
   * @returns {{ correct: boolean, correctAnswer: * }}
   */
  submitAnswer(sessionId, questionId, answer) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    const question = session.questions.find((q) => q.id === questionId);
    if (!question) throw new Error("Question not found");

    const correct = answer === question.correctAnswer;
    session.answers[questionId] = {
      answer,
      correct,
      correctAnswer: question.correctAnswer,
    };

    return { correct, correctAnswer: question.correctAnswer };
  }

  /**
   * Move to next question.
   * @param {string} sessionId
   * @returns {boolean} — true if there is a next question
   */
  nextQuestion(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    if (session.currentIndex < session.questions.length - 1) {
      session.currentIndex++;
      return true;
    }
    return false;
  }

  /**
   * Move to previous question.
   * @param {string} sessionId
   * @returns {boolean} — true if there is a previous question
   */
  previousQuestion(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    if (session.currentIndex > 0) {
      session.currentIndex--;
      return true;
    }
    return false;
  }

  /**
   * Calculate score for a session.
   * @param {string} sessionId
   * @returns {{ correct: number, total: number, percentage: number }}
   */
  calculateScore(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    let correct = 0;
    session.questions.forEach((q) => {
      const ans = session.answers[q.id];
      if (ans && ans.correct) correct++;
    });

    const total = session.questions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    session.score = { correct, total, percentage };
    return session.score;
  }

  /**
   * Get wrong answers.
   * @param {string} sessionId
   * @returns {Array<{question: Question, userAnswer: *, correctAnswer: *}>}
   */
  getWrongAnswers(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    return session.questions
      .filter((q) => {
        const ans = session.answers[q.id];
        return ans && !ans.correct;
      })
      .map((q) => ({
        question: q,
        userAnswer: session.answers[q.id].answer,
        correctAnswer: session.answers[q.id].correctAnswer,
      }));
  }

  /**
   * Retry quiz with wrong answers only.
   * @param {string} sessionId
   * @returns {QuizSession}
   */
  retryWrongAnswers(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    const wrongQuestions = session.questions.filter((q) => {
      const ans = session.answers[q.id];
      return ans && !ans.correct;
    });

    if (wrongQuestions.length === 0) {
      throw new Error("No wrong answers to retry");
    }

    const newSessionId = this._generateSessionId();
    const newSession = {
      id: newSessionId,
      mode: "retry",
      subjectId: session.subjectId,
      chapterId: session.chapterId,
      questions: wrongQuestions,
      currentIndex: 0,
      answers: {},
      startTime: Date.now(),
      endTime: null,
      completed: false,
      score: null,
    };

    this.sessions.set(newSessionId, newSession);
    return newSession;
  }

  /**
   * Complete a quiz session.
   * @param {string} sessionId
   * @returns {QuizResult}
   */
  completeQuiz(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    session.completed = true;
    session.endTime = Date.now();
    const score = this.calculateScore(sessionId);

    const result = {
      id: session.id,
      mode: session.mode,
      subjectId: session.subjectId,
      chapterId: session.chapterId,
      score,
      totalQuestions: session.questions.length,
      duration: session.endTime - session.startTime,
      completedAt: session.endTime,
      wrongAnswers: this.getWrongAnswers(sessionId),
    };

    this.saveResult(result);
    return result;
  }

  /**
   * Save quiz result to localStorage.
   * @param {QuizResult} result
   */
  saveResult(result) {
    try {
      const history = this.getHistory();
      history.unshift(result);
      // Keep only last 50 results
      const trimmed = history.slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch (e) {
      console.warn("QuizService: failed to save result", e);
    }
  }

  /**
   * Get quiz history.
   * @returns {QuizResult[]}
   */
  getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn("QuizService: failed to parse history", e);
      return [];
    }
  }

  /**
   * Bookmark a question.
   * @param {string} questionId
   */
  bookmarkQuestion(questionId) {
    try {
      const bookmarks = this.getBookmarks();
      bookmarks[questionId] = true;
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn("QuizService: failed to bookmark", e);
    }
  }

  /**
   * Remove bookmark from a question.
   * @param {string} questionId
   */
  unbookmarkQuestion(questionId) {
    try {
      const bookmarks = this.getBookmarks();
      delete bookmarks[questionId];
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn("QuizService: failed to unbookmark", e);
    }
  }

  /**
   * Get all bookmarked questions.
   * @returns {object}
   */
  getBookmarks() {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn("QuizService: failed to parse bookmarks", e);
      return {};
    }
  }

  /**
   * Check if a question is bookmarked.
   * @param {string} questionId
   * @returns {boolean}
   */
  isBookmarked(questionId) {
    const bookmarks = this.getBookmarks();
    return !!bookmarks[questionId];
  }

  /**
   * Get session by ID.
   * @param {string} sessionId
   * @returns {QuizSession}
   */
  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }
}

// Singleton instance
const quizService = new QuizService();
export default quizService;