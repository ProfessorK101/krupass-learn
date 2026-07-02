/**
 * ImportService
 *
 * Handles bulk import parsing, validation, and execution for subjects, chapters, lessons, and questions.
 * Supports JSON, CSV, and Markdown input formats.
 * Stores import history in localStorage and optionally persists history to Supabase when available.
 */

import supabase, { isDemoMode } from "../lib/supabase.js";
import adminService from "./AdminService.js";
import questionAdminService from "./QuestionAdminService.js";
import contentService from "./ContentService.js";

const HISTORY_KEY = "kp_import_history";

class ImportService {
  constructor() {
    this._useDatabase = !isDemoMode;
  }

  getHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  async clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  }

  async addHistory(entry) {
    const history = this.getHistory();
    history.unshift({
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
      ...entry,
    });
    const trimmed = history.slice(0, 50);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }

    if (this._useDatabase) {
      try {
        await supabase.from("import_history").insert({
          created_at: new Date().toISOString(),
          target: entry.target,
          mode: entry.mode,
          summary: entry.summary,
          source: entry.source,
          details: entry.details,
        });
      } catch {
        // table may not exist or insert may fail, ignore
      }
    }

    return trimmed;
  }

  parseInput(rawText, format = "json") {
    if (!rawText || !rawText.trim()) {
      return [];
    }

    const normalized = rawText.trim();
    if (format === "json") {
      return this._parseJSON(normalized);
    }
    if (format === "csv") {
      return this._parseCSV(normalized);
    }
    if (format === "markdown" || format === "md") {
      return this._parseMarkdown(normalized);
    }

    throw new Error("Unsupported import format");
  }

  _parseJSON(rawText) {
    const data = JSON.parse(rawText);
    if (!Array.isArray(data)) {
      throw new Error("JSON input must be an array of items");
    }
    return data.map((item) => this._normalizeObject(item));
  }

  _parseCSV(rawText) {
    const lines = rawText.split(/\r?\n/).filter((line) => line.trim() !== "");
    if (lines.length < 2) {
      throw new Error("CSV input must contain a header row and at least one item");
    }
    const headers = this._parseCSVLine(lines[0]);
    return lines.slice(1).map((line) => {
      const values = this._parseCSVLine(line);
      const item = {};
      headers.forEach((header, index) => {
        item[this._normalizeKey(header)] = this._castValue(values[index] ?? "");
      });
      return this._normalizeObject(item);
    });
  }

  _parseCSVLine(line) {
    const values = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
          continue;
        }
        inQuotes = !inQuotes;
        continue;
      }
      if (char === "," && !inQuotes) {
        values.push(current);
        current = "";
        continue;
      }
      current += char;
    }
    values.push(current);
    return values.map((value) => value.trim());
  }

  _parseMarkdown(rawText) {
    const blocks = rawText
      .split(/^---$/m)
      .map((block) => block.trim())
      .filter(Boolean);

    return blocks.map((block) => {
      const lines = block.split(/\r?\n/);
      const item = {};
      let currentKey = null;
      let listBuffer = [];

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        if (line.startsWith("#")) {
          continue;
        }
        const match = line.match(/^([\w_\-]+):\s*(.*)$/);
        if (match) {
          if (currentKey && listBuffer.length > 0) {
            item[currentKey] = listBuffer.slice();
            listBuffer = [];
          }
          currentKey = this._normalizeKey(match[1]);
          const value = match[2].trim();
          if (value === "|") {
            item[currentKey] = [];
          } else if (value === "" || value === "-" ) {
            item[currentKey] = [];
          } else {
            item[currentKey] = this._castValue(value);
            currentKey = null;
          }
          continue;
        }
        const listMatch = line.match(/^-\s+(.*)$/);
        if (listMatch && currentKey) {
          listBuffer.push(this._castValue(listMatch[1].trim()));
          continue;
        }
      }

      if (currentKey && listBuffer.length > 0) {
        item[currentKey] = listBuffer.slice();
      }

      return this._normalizeObject(item);
    });
  }

  _normalizeKey(key) {
    return key
      .trim()
      .replace(/[-\s]+/g, "_")
      .replace(/([A-Z])/g, (match) => `_${match.toLowerCase()}`)
      .toLowerCase();
  }

  _normalizeObject(raw = {}) {
    const item = {};
    Object.entries(raw).forEach(([key, value]) => {
      const normalizedKey = this._normalizeKey(key);
      if (Array.isArray(value)) {
        item[normalizedKey] = value.map((entry) => (typeof entry === "string" ? entry.trim() : entry));
      } else if (typeof value === "string") {
        item[normalizedKey] = value.trim();
      } else {
        item[normalizedKey] = value;
      }
    });
    return item;
  }

  _castValue(value) {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    if (trimmed === "") return "";
    if (!Number.isNaN(Number(trimmed)) && trimmed !== "") {
      return Number(trimmed);
    }
    if (/^\[(.*)\]$/.test(trimmed)) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }

  async validateItems(items = [], target = "questions") {
    const results = [];
    const existingSubjects = await adminService.getSubjects();
    const subjectIds = new Set(existingSubjects.map((subject) => subject.id));
    const chapterMap = {};
    const lessonMap = {};
    const questions = await questionAdminService.getQuestions();

    for (const subject of existingSubjects) {
      const chapters = await adminService.getChapters(subject.id);
      chapters.forEach((chapter) => {
        chapterMap[chapter.id] = chapter;
      });
    }

    for (const chapter of Object.values(chapterMap)) {
      const lessons = await adminService.getLessons(chapter.id);
      lessons.forEach((lesson) => {
        lessonMap[lesson.id] = lesson;
      });
    }

    const idTracker = new Set();
    const questionTextTracker = new Set();
    const lessonTitleTracker = new Set();

    items.forEach((item, index) => {
      const result = {
        index,
        item,
        valid: true,
        errors: [],
        warnings: [],
        duplicateId: false,
        duplicateItem: false,
      };

      const id = item.id?.toString().trim();
      if (!id) {
        result.errors.push("Missing id");
      }

      const subjectId = item.subject_id || item.subjectid || item.subject || item.subject_id;
      const chapterId = item.chapter_id || item.chapterid || item.chapter || item.chapter_id;
      const lessonId = item.lesson_id || item.lessonid || item.lesson || item.lesson_id;
      const title = item.title || item.name || item.question;
      const difficulty = item.difficulty;
      const choices = Array.isArray(item.choices) ? item.choices : (item.choices ? [item.choices] : []);
      const correctAnswer = item.correct_answer ?? item.correctanswer ?? item.correct_answer ?? item.correct_answer;
      const questionText = item.question || item.question_text || item.questiontext;
      const references = item.references;

      if (id && idTracker.has(id)) {
        result.duplicateId = true;
        result.errors.push("Duplicate id in import payload");
      }
      if (id) idTracker.add(id);

      if (target === "questions") {
        if (!subjectId) result.errors.push("Missing subjectId");
        if (!chapterId) result.errors.push("Missing chapterId");
        if (!lessonId) result.errors.push("Missing lessonId");
        if (!questionText) result.errors.push("Missing question text");
        if (!choices || choices.length < 2) result.errors.push("At least 2 choices are required");
        if (!correctAnswer) result.errors.push("Missing correctAnswer");
        if (choices && !choices.includes(correctAnswer)) {
          result.errors.push("correctAnswer is not included in choices");
        }
        if (references != null && references !== "" && typeof references !== "string") {
          result.errors.push("Invalid references format");
        }
        if (subjectId && !subjectIds.has(subjectId)) {
          result.errors.push("Invalid subjectId");
        }
        if (chapterId && !chapterMap[chapterId]) {
          result.errors.push("Invalid chapterId");
        }
        if (lessonId && !lessonMap[lessonId]) {
          result.errors.push("Invalid lessonId");
        }
        if (questionText && questionTextTracker.has(questionText.trim().toLowerCase())) {
          result.duplicateItem = true;
          result.warnings.push("Duplicate question text in import payload");
        }
        if (questionText) questionTextTracker.add(questionText.trim().toLowerCase());

        const existingById = questions.find((q) => q.id === id);
        if (existingById) {
          result.warnings.push("Existing question id will be updated or skipped based on mode");
        }
        if (questionText && !existingById) {
          const existingByText = questions.find((q) => q.question?.trim().toLowerCase() === questionText.trim().toLowerCase());
          if (existingByText) {
            result.warnings.push("Question text duplicates an existing question");
          }
        }
      }

      if (target === "lessons") {
        if (!title) result.errors.push("Missing lesson title");
        if (!difficulty) result.errors.push("Missing difficulty");
        if (!chapterId) result.errors.push("Missing chapterId");
        if (subjectId && !subjectIds.has(subjectId)) {
          result.errors.push("Invalid subjectId");
        }
        if (chapterId && !chapterMap[chapterId]) {
          result.errors.push("Invalid chapterId");
        }
        if (lessonTitleTracker.has(`${chapterId}:${title?.trim().toLowerCase()}`)) {
          result.duplicateItem = true;
          result.warnings.push("Duplicate lesson title in import payload");
        }
        if (title) lessonTitleTracker.add(`${chapterId}:${title?.trim().toLowerCase()}`);

        const existingLesson = Object.values(lessonMap).find((lesson) => lesson.id === id);
        if (existingLesson) {
          result.warnings.push("Existing lesson id will be updated or skipped based on mode");
        }
      }

      result.valid = result.errors.length === 0;
      results.push(result);
    });

    return results;
  }

  async importItems(items = [], target = "questions", mode = "merge", source = "inline") {
    const validation = await this.validateItems(items, target);
    const summary = {
      total: items.length,
      valid: validation.filter((item) => item.valid).length,
      invalid: validation.filter((item) => !item.valid).length,
      warnings: validation.reduce((acc, item) => acc + item.warnings.length, 0),
      duplicates: validation.filter((item) => item.duplicateId || item.duplicateItem).length,
      imported: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
    };

    const details = [];

    for (const row of validation) {
      if (!row.valid) {
        details.push({ index: row.index, status: "invalid", errors: row.errors });
        continue;
      }

      const item = this._normalizeImportItem(row.item, target);
      const existing = await this._findExisting(item, target);
      if (existing && mode === "skip") {
        summary.skipped += 1;
        details.push({ index: row.index, status: "skipped", reason: "Existing item" });
        continue;
      }

      try {
        if (existing) {
          await this._updateItem(existing.id, item, target, mode === "replace");
          summary.updated += 1;
          details.push({ index: row.index, status: "updated" });
        } else {
          await this._createItem(item, target);
          summary.imported += 1;
          details.push({ index: row.index, status: "imported" });
        }
      } catch (err) {
        summary.failed += 1;
        details.push({ index: row.index, status: "failed", error: err.message });
      }
    }

    summary.valid = items.length - summary.invalid;

    await this.addHistory({
      target,
      mode,
      source,
      summary,
      details,
    });

    return { summary, validation, details };
  }

  _normalizeImportItem(item, target) {
    const normalized = { ...item };

    if (target === "questions") {
      normalized.subject = item.subject_id || item.subjectId || item.subject || "";
      normalized.chapter = item.chapter_id || item.chapterId || item.chapter || "";
      normalized.lesson = item.lesson_id || item.lessonId || item.lesson || "";
      normalized.correctAnswer = item.correct_answer ?? item.correctAnswer ?? item.correctanswer ?? "";
      normalized.tags = Array.isArray(item.tags)
        ? item.tags
        : typeof item.tags === "string"
        ? item.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
      normalized.year = item.year ? Number(item.year) : null;
      normalized.status = item.status || "draft";
      normalized.images = Array.isArray(item.images) ? item.images : [];
      normalized.references = item.references || "";
      normalized.question = item.question || item.question_text || item.questiontext || "";
      normalized.choices = Array.isArray(item.choices)
        ? item.choices.map((choice) => (typeof choice === "string" ? choice : String(choice)))
        : typeof item.choices === "string"
        ? item.choices.split(";").map((c) => c.trim()).filter(Boolean)
        : [];
      normalized.id = item.id;
    }

    if (target === "lessons") {
      normalized.id = item.id;
      normalized.title = item.title || item.name || "";
      normalized.chapter_id = item.chapter_id || item.chapterId || item.chapter || "";
      normalized.subject_id = item.subject_id || item.subjectId || item.subject || "";
      normalized.difficulty = item.difficulty || "medium";
      normalized.quick = item.quick || "";
      normalized.easy = item.easy || "";
      normalized.medium = item.medium || "";
      normalized.hard = item.hard || "";
      normalized.tip = item.tip || "";
      normalized.status = item.status || "draft";
    }

    if (target === "subjects") {
      normalized.id = item.id;
      normalized.label = item.label || item.name || item.title || "";
      normalized.fullTitle = item.full_title || item.fullTitle || item.description || "";
      normalized.color = item.color || item.color || "#333333";
      normalized.lightColor = item.light_color || item.lightColor || "#666666";
      normalized.bg = item.bg || "#ffffff";
      normalized.border = item.border || "#cccccc";
      normalized.sort_order = Number(item.sort_order) || 0;
      normalized.is_active = item.is_active !== false;
    }

    if (target === "chapters") {
      normalized.id = item.id;
      normalized.subject_id = item.subject_id || item.subjectId || item.subject || "";
      normalized.title = item.title || item.name || "";
      normalized.icon = item.icon || "📖";
      normalized.score = Number(item.score) || 0;
      normalized.sort_order = Number(item.sort_order) || 0;
      normalized.is_active = item.is_active !== false;
    }

    return normalized;
  }

  async _findExisting(item, target) {
    if (target === "questions") {
      if (item.id) {
        const existing = await questionAdminService.getQuestion(item.id);
        if (existing) return existing;
      }
      const existingByText = (await questionAdminService.getQuestions()).find(
        (q) => q.question?.trim().toLowerCase() === item.question?.trim().toLowerCase()
      );
      return existingByText || null;
    }
    if (target === "lessons") {
      if (item.id) {
        return adminService.getLesson(item.id);
      }
      return null;
    }
    if (target === "subjects") {
      if (item.id) {
        const subjects = await adminService.getSubjects();
        return subjects.find((subject) => subject.id === item.id) || null;
      }
      return null;
    }
    if (target === "chapters") {
      if (item.id) {
        for (const subject of await adminService.getSubjects()) {
          const chapters = await adminService.getChapters(subject.id);
          const found = chapters.find((chapter) => chapter.id === item.id);
          if (found) return found;
        }
      }
      return null;
    }
    return null;
  }

  async _createItem(item, target) {
    if (target === "questions") {
      return questionAdminService.createQuestion(item);
    }
    if (target === "lessons") {
      return adminService.createLesson(item);
    }
    if (target === "subjects") {
      return adminService.createSubject(item);
    }
    if (target === "chapters") {
      return adminService.createChapter(item);
    }
    throw new Error(`Unsupported import target: ${target}`);
  }

  async _updateItem(id, item, target) {
    if (target === "questions") {
      return questionAdminService.updateQuestion(id, item);
    }
    if (target === "lessons") {
      return adminService.updateLesson(id, item);
    }
    if (target === "subjects") {
      return adminService.updateSubject(id, item);
    }
    if (target === "chapters") {
      return adminService.updateChapter(id, item);
    }
    throw new Error(`Unsupported import target: ${target}`);
  }
}

const importService = new ImportService();
export default importService;
