/**
 * MockExamService
 *
 * Full mock exam system that simulates real exam conditions.
 * Uses QuestionBankService and QuizService internally.
 *
 * Features:
 * - Exam presets (ภาค ก, ภาค ข, Full Exam)
 * - Custom exam configuration
 * - Timer with auto-submit
 * - Analytics and review
 * - History tracking
 * - Export results
 */

import questionBankService from "./QuestionBankService";

const STORAGE_KEY = "kp_mock_exams";

class MockExamService {
  constructor() {
    this.exams = new Map();
    this._loadExams();
  }

  /**
   * Load exams from storage.
   * @private
   */
  _loadExams() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      Object.entries(data).forEach(([id, exam]) => {
        this.exams.set(id, exam);
      });
    } catch (e) {
      console.warn("MockExamService: failed to load exams", e);
    }
  }

  /**
   * Save exams to storage.
   * @private
   */
  _saveExams() {
    try {
      const data = Object.fromEntries(this.exams);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("MockExamService: failed to save exams", e);
    }
  }

  /**
   * Generate unique exam ID.
   * @private
   * @returns {string}
   */
  _generateExamId() {
    return "exam_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Create exam preset.
   * @param {string} preset — "ภาค ก" | "ภาค ข" | "full"
   * @returns {MockExam}
   */
  createPresetExam(preset) {
    let filters, questionCount, duration;

    switch (preset) {
      case "ภาค ก":
        filters = { subject: "gor" };
        questionCount = 50;
        duration = 90;
        break;
      case "ภาค ข":
        filters = { subject: "khor" };
        questionCount = 50;
        duration = 90;
        break;
      case "full":
        filters = {};
        questionCount = 100;
        duration = 180;
        break;
      default:
        throw new Error("Invalid preset");
    }

    const questions = questionBankService.getRandomQuestions(questionCount, filters);
    
    if (questions.length === 0) {
      throw new Error("No questions available for this preset");
    }

    const examId = this._generateExamId();
    const exam = {
      id: examId,
      preset,
      questions,
      duration,
      startTime: null,
      endTime: null,
      answers: {},
      completed: false,
      submitted: false,
    };

    this.exams.set(examId, exam);
    this._saveExams();
    return exam;
  }

  /**
   * Create custom exam.
   * @param {object} config
   * @returns {MockExam}
   */
  createCustomExam(config) {
    const {
      subjects = [],
      chapters = [],
      questionCount = 20,
      difficulty,
      years = [],
      randomize = true,
      duration = 30,
    } = config;

    let filters = {};

    if (subjects.length > 0) {
      filters.subject = subjects[0]; // Simplified: single subject for now
    }

    if (chapters.length > 0) {
      filters.chapter = chapters[0];
    }

    if (difficulty) {
      filters.difficulty = difficulty;
    }

    if (years.length > 0) {
      filters.year = years[0]; // Simplified: single year for now
    }

    let questions = questionBankService.getQuestions(filters);

    // Apply year filter manually if multiple years
    if (years.length > 1) {
      questions = questions.filter((q) => years.includes(q.year));
    }

    // Randomize
    if (randomize) {
      questions = questionBankService._shuffle(questions);
    }

    // Limit question count
    questions = questions.slice(0, questionCount);

    if (questions.length === 0) {
      throw new Error("No questions available with selected filters");
    }

    const examId = this._generateExamId();
    const exam = {
      id: examId,
      preset: "custom",
      config,
      questions,
      duration,
      startTime: null,
      endTime: null,
      answers: {},
      completed: false,
      submitted: false,
    };

    this.exams.set(examId, exam);
    this._saveExams();
    return exam;
  }

  /**
   * Start exam.
   * @param {string} examId
   */
  startExam(examId) {
    const exam = this.exams.get(examId);
    if (!exam) throw new Error("Exam not found");
    if (exam.submitted) throw new Error("Exam already submitted");

    exam.startTime = Date.now();
    exam.endTime = exam.startTime + exam.duration * 60 * 1000; // duration in minutes
    this._saveExams();
  }

  /**
   * Submit answer.
   * @param {string} examId
   * @param {string} questionId
   * @param {*} answer
   */
  submitAnswer(examId, questionId, answer) {
    const exam = this.exams.get(examId);
    if (!exam) throw new Error("Exam not found");
    if (exam.submitted) throw new Error("Exam already submitted");

    exam.answers[questionId] = answer;
    this._saveExams();
  }

  /**
   * Auto-submit exam when time runs out.
   * @param {string} examId
   * @returns {MockExamResult}
   */
  autoSubmit(examId) {
    const exam = this.exams.get(examId);
    if (!exam) throw new Error("Exam not found");
    if (exam.submitted) throw new Error("Exam already submitted");

    return this.submitExam(examId);
  }

  /**
   * Submit exam.
   * @param {string} examId
   * @returns {MockExamResult}
   */
  submitExam(examId) {
    const exam = this.exams.get(examId);
    if (!exam) throw new Error("Exam not found");
    if (exam.submitted) throw new Error("Exam already submitted");

    exam.submitted = true;
    exam.completed = true;
    exam.endTime = Date.now();

    // Calculate results
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const wrongAnswers = [];

    exam.questions.forEach((q) => {
      const userAnswer = exam.answers[q.id];
      if (userAnswer === undefined || userAnswer === null) {
        unanswered++;
      } else if (userAnswer === q.correctAnswer) {
        correct++;
      } else {
        incorrect++;
        wrongAnswers.push({
          question: q,
          userAnswer,
          correctAnswer: q.correctAnswer,
        });
      }
    });

    const total = exam.questions.length;
    const percentage = Math.round((correct / total) * 100);
    const duration = exam.endTime - exam.startTime;

    const result = {
      examId: exam.id,
      preset: exam.preset,
      total,
      correct,
      incorrect,
      unanswered,
      percentage,
      duration,
      completedAt: exam.endTime,
      wrongAnswers,
      passed: percentage >= 70,
    };

    exam.result = result;
    this._saveExams();
    return result;
  }

  /**
   * Get exam by ID.
   * @param {string} examId
   * @returns {MockExam}
   */
  getExam(examId) {
    return this.exams.get(examId) || null;
  }

  /**
   * Get exam history.
   * @returns {MockExam[]}
   */
  getExamHistory() {
    return Array.from(this.exams.values())
      .filter((exam) => exam.submitted)
      .sort((a, b) => (b.endTime || 0) - (a.endTime || 0));
  }

  /**
   * Get exam statistics.
   * @returns {object}
   */
  getExamStats() {
    const history = this.getExamHistory();
    
    if (history.length === 0) {
      return {
        totalExams: 0,
        averageScore: 0,
        averagePercentage: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        passRate: 0,
      };
    }

    const totalExams = history.length;
    const totalPercentage = history.reduce((sum, exam) => sum + (exam.result?.percentage || 0), 0);
    const averagePercentage = Math.round(totalPercentage / totalExams);
    const totalQuestions = history.reduce((sum, exam) => sum + exam.questions.length, 0);
    const totalCorrect = history.reduce((sum, exam) => sum + (exam.result?.correct || 0), 0);
    const passed = history.filter((exam) => exam.result?.passed).length;
    const passRate = Math.round((passed / totalExams) * 100);

    return {
      totalExams,
      averageScore: averagePercentage,
      averagePercentage,
      totalQuestions,
      totalCorrect,
      passRate,
    };
  }

  /**
   * Retry exam (create new exam with same config).
   * @param {string} examId
   * @returns {MockExam}
   */
  retryExam(examId) {
    const exam = this.exams.get(examId);
    if (!exam) throw new Error("Exam not found");

    if (exam.preset === "custom") {
      return this.createCustomExam(exam.config);
    } else {
      return this.createPresetExam(exam.preset);
    }
  }

  /**
   * Export exam result as JSON.
   * @param {string} examId
   * @returns {string}
   */
  exportResult(examId) {
    const exam = this.exams.get(examId);
    if (!exam || !exam.result) throw new Error("Exam not found or not completed");

    const exportData = {
      exam: {
        id: exam.id,
        preset: exam.preset,
        duration: exam.duration,
        completedAt: new Date(exam.endTime).toISOString(),
      },
      result: exam.result,
      questions: exam.questions.map((q) => ({
        id: q.id,
        question: q.question,
        choices: q.choices,
        correctAnswer: q.correctAnswer,
        userAnswer: exam.answers[q.id],
        correct: exam.answers[q.id] === q.correctAnswer,
        explanation: q.explanation,
      })),
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Delete exam.
   * @param {string} examId
   */
  deleteExam(examId) {
    this.exams.delete(examId);
    this._saveExams();
  }

  /**
   * Clear all exams.
   */
  clearAll() {
    this.exams.clear();
    this._saveExams();
  }

  /**
   * Get available presets.
   * @returns {Array<{id: string, name: string, description: string}>}
   */
  getPresets() {
    return [
      {
        id: "ภาค ก",
        name: "ภาค ก",
        description: "วิชาภาษาไทย และ ภาษาอังกฤษ",
        questionCount: 50,
        duration: 90,
      },
      {
        id: "ภาค ข",
        name: "ภาค ข",
        description: "วิชาคณิตศาสตร์ และ วิทยาศาสตร์",
        questionCount: 50,
        duration: 90,
      },
      {
        id: "full",
        name: "Full Exam",
        description: "ทุกวิชา (ภาค ก + ภาค ข)",
        questionCount: 100,
        duration: 180,
      },
    ];
  }
}

// Singleton instance
const mockExamService = new MockExamService();
export default mockExamService;