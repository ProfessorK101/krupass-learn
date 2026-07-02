/**
 * ValidationService
 *
 * Content validation engine for the publishing workflow.
 * Validates subjects, chapters, lessons, and questions before publishing.
 * Returns severity-graded errors and warnings.
 *
 * Milestone 12 — Content Validation & Publishing Workflow
 */

import adminService from "./AdminService.js";
import questionAdminService from "./QuestionAdminService.js";

// Severity levels
export const SEVERITY = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

const SEVERITY_ORDER = [SEVERITY.CRITICAL, SEVERITY.HIGH, SEVERITY.MEDIUM, SEVERITY.LOW];

class ValidationService {
  // ──────────────────────────────────────────────
  //  Validate Subjects
  // ──────────────────────────────────────────────

  /**
   * Validate all subjects.
   * @param {Array} subjects - List of subjects
   * @returns {Promise<{ valid: boolean, errors: Array, warnings: Array }>}
   */
  async validateSubjects(subjects) {
    const errors = [];
    const warnings = [];

    if (!subjects || subjects.length === 0) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "subjects",
        message: "ไม่มีวิชาในระบบ (No subjects found)",
      });
      return { valid: false, errors, warnings };
    }

    // Check for duplicate IDs
    const idSet = new Set();
    for (const subject of subjects) {
      if (!subject.id || !subject.id.trim()) {
        errors.push({
          level: SEVERITY.CRITICAL,
          field: "id",
          entityId: subject.id || "unknown",
          message: "รหัสวิชา (ID) ไม่ควรเป็นค่าว่าง",
        });
        continue;
      }
      if (idSet.has(subject.id)) {
        errors.push({
          level: SEVERITY.CRITICAL,
          field: "id",
          entityId: subject.id,
          message: `พบรหัสวิชาซ้ำ: "${subject.id}"`,
        });
      }
      idSet.add(subject.id);
    }

    // Check for duplicate names (labels)
    const labelSet = new Set();
    for (const subject of subjects) {
      if (!subject.label || !subject.label.trim()) {
        errors.push({
          level: SEVERITY.HIGH,
          field: "label",
          entityId: subject.id,
          message: `วิชา "${subject.id}" ไม่มีชื่อ (label)`,
        });
        continue;
      }
      if (labelSet.has(subject.label.trim())) {
        errors.push({
          level: SEVERITY.CRITICAL,
          field: "label",
          entityId: subject.id,
          message: `พบชื่อวิชาซ้ำ: "${subject.label}"`,
        });
      }
      labelSet.add(subject.label.trim());
    }

    // Warnings for missing optional fields
    for (const subject of subjects) {
      if (!subject.fullTitle && !subject.full_title) {
        warnings.push({
          level: SEVERITY.LOW,
          field: "fullTitle",
          entityId: subject.id,
          message: `วิชา "${subject.id}" ไม่มีชื่อเต็ม (fullTitle)`,
        });
      }
    }

    const criticalErrors = errors.filter((e) => e.level === SEVERITY.CRITICAL);
    return {
      valid: criticalErrors.length === 0,
      errors,
      warnings,
    };
  }

  // ──────────────────────────────────────────────
  //  Validate Chapters
  // ──────────────────────────────────────────────

  /**
   * Validate chapters for a subject.
   * @param {Array} chapters - List of chapters
   * @param {Array} allSubjects - All subjects for reference validation
   * @returns {Promise<{ valid: boolean, errors: Array, warnings: Array }>}
   */
  async validateChapters(chapters, allSubjects) {
    const errors = [];
    const warnings = [];

    if (!chapters || chapters.length === 0) {
      warnings.push({
        level: SEVERITY.MEDIUM,
        field: "chapters",
        message: "ไม่มีบท (chapters) ในระบบ",
      });
      return { valid: true, errors, warnings };
    }

    const subjectIds = new Set(allSubjects.map((s) => s.id));

    // Track sort_order uniqueness per subject
    const orderMap = {};

    for (const chapter of chapters) {
      // Validate subject ID reference
      if (!chapter.subject_id && !chapter.subjectId) {
        errors.push({
          level: SEVERITY.CRITICAL,
          field: "subject_id",
          entityId: chapter.id,
          message: `บท "${chapter.id}" ไม่มีการอ้างอิงถึงวิชา (subject_id)`,
        });
      } else {
        const sid = chapter.subject_id || chapter.subjectId;
        if (!subjectIds.has(sid)) {
          errors.push({
            level: SEVERITY.CRITICAL,
            field: "subject_id",
            entityId: chapter.id,
            message: `บท "${chapter.id}" อ้างอิงถึงวิชาที่ไม่มีอยู่: "${sid}"`,
          });
        }
      }

      // Validate sort_order uniqueness
      const sid = chapter.subject_id || chapter.subjectId || "unknown";
      if (!orderMap[sid]) orderMap[sid] = new Set();
      const order = chapter.sort_order;
      if (order !== undefined && order !== null) {
        if (orderMap[sid].has(order)) {
          errors.push({
            level: SEVERITY.HIGH,
            field: "sort_order",
            entityId: chapter.id,
            message: `บท "${chapter.id}" มีลำดับ (sort_order) ซ้ำ: ${order} ในวิชา "${sid}"`,
          });
        }
        orderMap[sid].add(order);
      }

      // Title check
      if (!chapter.title || !chapter.title.trim()) {
        errors.push({
          level: SEVERITY.HIGH,
          field: "title",
          entityId: chapter.id,
          message: `บท "${chapter.id}" ไม่มีชื่อ (title)`,
        });
      }
    }

    const criticalErrors = errors.filter((e) => e.level === SEVERITY.CRITICAL);
    return {
      valid: criticalErrors.length === 0,
      errors,
      warnings,
    };
  }

  // ──────────────────────────────────────────────
  //  Validate Lessons
  // ──────────────────────────────────────────────

  /**
   * Validate a single lesson.
   * @param {object} lesson - Lesson object
   * @returns {{ valid: boolean, errors: Array, warnings: Array }}
   */
  validateLesson(lesson) {
    const errors = [];
    const warnings = [];

    if (!lesson) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "lesson",
        message: "ไม่มีข้อมูลบทเรียน (lesson is null)",
      });
      return { valid: false, errors, warnings };
    }

    // Title required
    if (!lesson.title || !lesson.title.trim()) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "title",
        entityId: lesson.id,
        message: `บทเรียน "${lesson.id}" ไม่มีชื่อ (title)`,
      });
    }

    // Check all difficulty sections exist
    const diffSections = ["quick", "easy", "medium", "hard", "tip"];
    for (const section of diffSections) {
      if (lesson[section] === undefined || lesson[section] === null) {
        errors.push({
          level: SEVERITY.HIGH,
          field: section,
          entityId: lesson.id,
          message: `บทเรียน "${lesson.id}" ไม่มีส่วน "${section}"`,
        });
      }
    }

    // Published status valid
    if (lesson.status) {
      const validStatuses = ["draft", "validation", "review", "approved", "published", "archived"];
      if (!validStatuses.includes(lesson.status)) {
        errors.push({
          level: SEVERITY.MEDIUM,
          field: "status",
          entityId: lesson.id,
          message: `บทเรียน "${lesson.id}" มีสถานะไม่ถูกต้อง: "${lesson.status}"`,
        });
      }
    }

    // Warnings for empty sections
    for (const section of diffSections) {
      if (lesson[section] !== undefined && lesson[section] !== null && !lesson[section].trim()) {
        warnings.push({
          level: SEVERITY.MEDIUM,
          field: section,
          entityId: lesson.id,
          message: `บทเรียน "${lesson.id}" ส่วน "${section}" ว่างเปล่า`,
        });
      }
    }

    const criticalErrors = errors.filter((e) => e.level === SEVERITY.CRITICAL);
    return {
      valid: criticalErrors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate all lessons for a chapter.
   * @param {Array} lessons - List of lessons
   * @returns {{ valid: boolean, errors: Array, warnings: Array }}
   */
  validateLessons(lessons) {
    const errors = [];
    const warnings = [];

    if (!lessons || lessons.length === 0) {
      warnings.push({
        level: SEVERITY.MEDIUM,
        field: "lessons",
        message: "ไม่มีบทเรียน (lessons) ในบทนี้",
      });
      return { valid: true, errors, warnings };
    }

    for (const lesson of lessons) {
      const result = this.validateLesson(lesson);
      errors.push(...result.errors);
      warnings.push(...result.warnings);
    }

    const criticalErrors = errors.filter((e) => e.level === SEVERITY.CRITICAL);
    return {
      valid: criticalErrors.length === 0,
      errors,
      warnings,
    };
  }

  // ──────────────────────────────────────────────
  //  Validate Questions
  // ──────────────────────────────────────────────

  /**
   * Validate a single question.
   * @param {object} question - Question object
   * @param {object} context - { subjects, chapters, lessons } for reference validation
   * @returns {{ valid: boolean, errors: Array, warnings: Array }}
   */
  validateQuestion(question, context = {}) {
    const errors = [];
    const warnings = [];

    if (!question) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "question",
        message: "ไม่มีข้อมูลข้อสอบ (question is null)",
      });
      return { valid: false, errors, warnings };
    }

    // Question text
    if (!question.question || !question.question.trim()) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "question",
        entityId: question.id,
        message: `ข้อ "${question.id}" ไม่มีเนื้อหาคำถาม`,
      });
    }

    // Choices validation
    if (!question.choices || !Array.isArray(question.choices)) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "choices",
        entityId: question.id,
        message: `ข้อ "${question.id}" ไม่มีตัวเลือก (choices)`,
      });
    } else {
      // Minimum 2 choices
      if (question.choices.length < 2) {
        errors.push({
          level: SEVERITY.CRITICAL,
          field: "choices",
          entityId: question.id,
          message: `ข้อ "${question.id}" มีตัวเลือกไม่ถึง 2 ข้อ (มี ${question.choices.length} ข้อ)`,
        });
      }

      // No empty text choices
      const emptyChoices = question.choices.filter(
        (c) => !c || (typeof c === "string" && !c.trim())
      );
      if (emptyChoices.length > 0) {
        errors.push({
          level: SEVERITY.CRITICAL,
          field: "choices",
          entityId: question.id,
          message: `ข้อ "${question.id}" มีตัวเลือกที่เป็นค่าว่าง ${emptyChoices.length} รายการ`,
        });
      }

      // No duplicate choices
      const choiceSet = new Set();
      const dupes = [];
      for (const choice of question.choices) {
        const normalized = (choice || "").trim().toLowerCase();
        if (normalized && choiceSet.has(normalized)) {
          dupes.push(choice);
        }
        choiceSet.add(normalized);
      }
      if (dupes.length > 0) {
        errors.push({
          level: SEVERITY.HIGH,
          field: "choices",
          entityId: question.id,
          message: `ข้อ "${question.id}" มีตัวเลือกซ้ำ: "${dupes.join('", "')}"`,
        });
      }
    }

    // Exactly one correct answer
    const correctAnswer = question.correctAnswer ?? question.correct_answer;
    if (correctAnswer === undefined || correctAnswer === null || correctAnswer === "") {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "correctAnswer",
        entityId: question.id,
        message: `ข้อ "${question.id}" ไม่ได้ระบุคำตอบที่ถูกต้อง (correctAnswer)`,
      });
    } else {
      // Verify correctAnswer is one of the choices
      if (question.choices && Array.isArray(question.choices) && question.choices.length > 0) {
        const isInChoices = question.choices.includes(correctAnswer) || 
          (typeof correctAnswer === "number" && correctAnswer >= 0 && correctAnswer < question.choices.length);
        if (!isInChoices) {
          errors.push({
            level: SEVERITY.HIGH,
            field: "correctAnswer",
            entityId: question.id,
            message: `ข้อ "${question.id}" คำตอบที่ถูกต้องไม่อยู่ในตัวเลือก`,
          });
        }
      }
    }

    // Explanation required
    if (!question.explanation || !question.explanation.trim()) {
      errors.push({
        level: SEVERITY.CRITICAL,
        field: "explanation",
        entityId: question.id,
        message: `ข้อ "${question.id}" ไม่มีคำอธิบาย (explanation)`,
      });
    }

    // Valid lessonId
    if (context.lessons && context.lessons.length > 0) {
      const lessonId = question.lesson || question.lessonId;
      if (!lessonId) {
        warnings.push({
          level: SEVERITY.MEDIUM,
          field: "lessonId",
          entityId: question.id,
          message: `ข้อ "${question.id}" ไม่ได้ระบุบทเรียน (lessonId)`,
        });
      } else if (!context.lessons.find((l) => l.id === lessonId)) {
        errors.push({
          level: SEVERITY.HIGH,
          field: "lessonId",
          entityId: question.id,
          message: `ข้อ "${question.id}" อ้างอิงถึงบทเรียนที่ไม่มีอยู่: "${lessonId}"`,
        });
      }
    }

    // Valid chapterId
    if (context.chapters && context.chapters.length > 0) {
      const chapterId = question.chapter || question.chapterId;
      if (!chapterId) {
        warnings.push({
          level: SEVERITY.MEDIUM,
          field: "chapterId",
          entityId: question.id,
          message: `ข้อ "${question.id}" ไม่ได้ระบุบท (chapterId)`,
        });
      } else if (!context.chapters.find((c) => c.id === chapterId)) {
        errors.push({
          level: SEVERITY.HIGH,
          field: "chapterId",
          entityId: question.id,
          message: `ข้อ "${question.id}" อ้างอิงถึงบทที่ไม่มีอยู่: "${chapterId}"`,
        });
      }
    }

    // Valid subjectId
    if (context.subjects && context.subjects.length > 0) {
      const subjectId = question.subject || question.subjectId;
      if (!subjectId) {
        warnings.push({
          level: SEVERITY.MEDIUM,
          field: "subjectId",
          entityId: question.id,
          message: `ข้อ "${question.id}" ไม่ได้ระบุวิชา (subjectId)`,
        });
      } else if (!context.subjects.find((s) => s.id === subjectId)) {
        errors.push({
          level: SEVERITY.HIGH,
          field: "subjectId",
          entityId: question.id,
          message: `ข้อ "${question.id}" อ้างอิงถึงวิชาที่ไม่มีอยู่: "${subjectId}"`,
        });
      }
    }

    const criticalErrors = errors.filter((e) => e.level === SEVERITY.CRITICAL);
    return {
      valid: criticalErrors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate all questions.
   * @param {Array} questions - List of questions
   * @param {object} context - { subjects, chapters, lessons }
   * @returns {{ valid: boolean, errors: Array, warnings: Array }}
   */
  async validateQuestions(questions, context = {}) {
    const errors = [];
    const warnings = [];

    if (!questions || questions.length === 0) {
      warnings.push({
        level: SEVERITY.LOW,
        field: "questions",
        message: "ไม่มีข้อสอบในระบบ",
      });
      return { valid: true, errors, warnings };
    }

    for (const question of questions) {
      const result = this.validateQuestion(question, context);
      errors.push(...result.errors);
      warnings.push(...result.warnings);
    }

    const criticalErrors = errors.filter((e) => e.level === SEVERITY.CRITICAL);
    return {
      valid: criticalErrors.length === 0,
      errors,
      warnings,
    };
  }

  // ──────────────────────────────────────────────
  //  Full Content Validation
  // ──────────────────────────────────────────────

  /**
   * Run full validation across all content.
   * @returns {Promise<{ valid: boolean, subjects: object, chapters: object, lessons: object, questions: object, summary: object }>}
   */
  async validateAll() {
    const summary = {
      totalErrors: 0,
      totalWarnings: 0,
      criticalCount: 0,
      highCount: 0,
      mediumCount: 0,
      lowCount: 0,
    };

    // Validate subjects
    const subjects = await adminService.getSubjects();
    const subjectsResult = await this.validateSubjects(subjects);
    this._accumulateSummary(summary, subjectsResult);

    // Validate chapters per subject
    const allChaptersResult = { errors: [], warnings: [] };
    for (const subject of subjects) {
      const chapters = await adminService.getChapters(subject.id);
      const result = await this.validateChapters(chapters, subjects);
      allChaptersResult.errors.push(...result.errors);
      allChaptersResult.warnings.push(...result.warnings);
    }
    this._accumulateSummary(summary, allChaptersResult);

    // Validate lessons per chapter
    const allLessonsResult = { errors: [], warnings: [] };
    for (const subject of subjects) {
      const chapters = await adminService.getChapters(subject.id);
      for (const chapter of chapters) {
        const lessons = await adminService.getLessons(chapter.id);
        const result = this.validateLessons(lessons);
        allLessonsResult.errors.push(...result.errors);
        allLessonsResult.warnings.push(...result.warnings);
      }
    }
    this._accumulateSummary(summary, allLessonsResult);

    // Validate questions
    const questions = await questionAdminService.getQuestions();
    const context = {
      subjects,
      chapters: [],
      lessons: [],
    };

    // Build context from subjects
    for (const subject of subjects) {
      const chapters = await adminService.getChapters(subject.id);
      context.chapters.push(...chapters);
      for (const chapter of chapters) {
        const lessons = await adminService.getLessons(chapter.id);
        context.lessons.push(...lessons);
      }
    }

    const questionsResult = await this.validateQuestions(questions, context);
    this._accumulateSummary(summary, questionsResult);

    const allErrors = [
      ...subjectsResult.errors,
      ...allChaptersResult.errors,
      ...allLessonsResult.errors,
      ...questionsResult.errors,
    ];
    const allWarnings = [
      ...subjectsResult.warnings,
      ...allChaptersResult.warnings,
      ...allLessonsResult.warnings,
      ...questionsResult.warnings,
    ];

    const criticalErrors = allErrors.filter((e) => e.level === SEVERITY.CRITICAL);

    return {
      valid: criticalErrors.length === 0,
      subjects: subjectsResult,
      chapters: { errors: allChaptersResult.errors, warnings: allChaptersResult.warnings },
      lessons: { errors: allLessonsResult.errors, warnings: allLessonsResult.warnings },
      questions: questionsResult,
      summary,
      allErrors,
      allWarnings,
    };
  }

  /**
   * Get validation summary for a single entity by type and ID.
   * @param {string} type - "subject" | "chapter" | "lesson" | "question"
   * @param {string} id - Entity ID
   * @returns {Promise<{ valid: boolean, errors: Array, warnings: Array }>}
   */
  async validateEntity(type, id) {
    switch (type) {
      case "subject": {
        const subjects = await adminService.getSubjects();
        const subject = subjects.find((s) => s.id === id);
        if (!subject) {
          return { valid: false, errors: [{ level: SEVERITY.CRITICAL, field: "id", message: `ไม่พบวิชา: "${id}"` }], warnings: [] };
        }
        return this.validateSubjects([subject]);
      }
      case "chapter": {
        const subjects = await adminService.getSubjects();
        const allChapters = [];
        for (const s of subjects) {
          const chapters = await adminService.getChapters(s.id);
          allChapters.push(...chapters);
        }
        const chapter = allChapters.find((c) => c.id === id);
        if (!chapter) {
          return { valid: false, errors: [{ level: SEVERITY.CRITICAL, field: "id", message: `ไม่พบบท: "${id}"` }], warnings: [] };
        }
        return this.validateChapters([chapter], subjects);
      }
      case "lesson": {
        const lesson = await adminService.getLesson(id);
        if (!lesson) {
          return { valid: false, errors: [{ level: SEVERITY.CRITICAL, field: "id", message: `ไม่พบบทเรียน: "${id}"` }], warnings: [] };
        }
        return this.validateLesson(lesson);
      }
      case "question": {
        const question = await questionAdminService.getQuestion(id);
        if (!question) {
          return { valid: false, errors: [{ level: SEVERITY.CRITICAL, field: "id", message: `ไม่พบข้อสอบ: "${id}"` }], warnings: [] };
        }
        const subjects = await adminService.getSubjects();
        const context = { subjects, chapters: [], lessons: [] };
        for (const s of subjects) {
          const chapters = await adminService.getChapters(s.id);
          context.chapters.push(...chapters);
          for (const c of chapters) {
            const lessons = await adminService.getLessons(c.id);
            context.lessons.push(...lessons);
          }
        }
        return this.validateQuestion(question, context);
      }
      default:
        return { valid: false, errors: [{ level: SEVERITY.CRITICAL, field: "type", message: `ประเภทไม่ถูกต้อง: "${type}"` }], warnings: [] };
    }
  }

  // ──────────────────────────────────────────────
  //  Helpers
  // ──────────────────────────────────────────────

  _accumulateSummary(summary, result) {
    summary.totalErrors += result.errors.length;
    summary.totalWarnings += result.warnings.length;
    summary.criticalCount += result.errors.filter((e) => e.level === SEVERITY.CRITICAL).length;
    summary.highCount += result.errors.filter((e) => e.level === SEVERITY.HIGH).length;
    summary.mediumCount += result.errors.filter((e) => e.level === SEVERITY.MEDIUM).length;
    summary.lowCount += result.errors.filter((e) => e.level === SEVERITY.LOW).length;
    summary.mediumCount += result.warnings.filter((w) => w.level === SEVERITY.MEDIUM).length;
    summary.lowCount += result.warnings.filter((w) => w.level === SEVERITY.LOW).length;
  }

  /**
   * Sort errors/warnings by severity (Critical first).
   * @param {Array} items
   * @returns {Array}
   */
  sortBySeverity(items) {
    return [...items].sort(
      (a, b) => SEVERITY_ORDER.indexOf(a.level) - SEVERITY_ORDER.indexOf(b.level)
    );
  }

  /**
   * Group errors/warnings by severity level.
   * @param {Array} items
   * @returns {object}
   */
  groupBySeverity(items) {
    const groups = {};
    for (const level of SEVERITY_ORDER) {
      const filtered = items.filter((i) => i.level === level);
      if (filtered.length > 0) groups[level] = filtered;
    }
    return groups;
  }
}

// Singleton instance
const validationService = new ValidationService();
export default validationService;