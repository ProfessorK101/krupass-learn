/**
 * QuestionAdminService
 *
 * Admin service for managing the question bank.
 * Wraps QuestionBankService internally for localStorage operations.
 * Supports Supabase when configured.
 *
 * Milestone 10 — Question Management System
 */

import supabase, { isDemoMode } from "../lib/supabase.js";
import questionBankService from "./QuestionBankService.js";

class QuestionAdminService {
  constructor() {
    this._useDatabase = !isDemoMode;
  }

  // ──────────────────────────────────────────────
  //  CRUD Operations
  // ──────────────────────────────────────────────

  /**
   * Get all questions with optional filters.
   * @param {object} filters - { subject, chapter, difficulty, status, search, year, exam, tags }
   * @param {object} sort - { field, direction }
   * @returns {Promise<Array>}
   */
  async getQuestions(filters = {}, sort = null) {
    let questions;

    if (this._useDatabase) {
      let query = supabase.from("questions").select("*");

      if (filters.subject) query = query.eq("subject", filters.subject);
      if (filters.chapter) query = query.eq("chapter", filters.chapter);
      if (filters.difficulty) query = query.eq("difficulty", filters.difficulty);
      if (filters.status) query = query.eq("status", filters.status);
      if (filters.year) query = query.eq("year", filters.year);
      if (filters.exam) query = query.eq("exam", filters.exam);

      if (sort && sort.field) {
        query = query.order(sort.field, { ascending: sort.direction !== "desc" });
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;
      questions = data || [];
    } else {
      // Use QuestionBankService for localStorage
      questions = questionBankService.getQuestions(filters);

      // Apply status filter (QuestionBankService doesn't have status)
      if (filters.status) {
        questions = questions.filter((q) => q.status === filters.status);
      }

      // Apply search filter
      if (filters.search) {
        const q = filters.search.toLowerCase();
        questions = questions.filter(
          (item) =>
            (item.question && item.question.toLowerCase().includes(q)) ||
            (item.explanation && item.explanation.toLowerCase().includes(q)) ||
            (item.tags && item.tags.some((t) => t.toLowerCase().includes(q)))
        );
      }

      // Apply sort
      if (sort && sort.field) {
        const dir = sort.direction === "desc" ? -1 : 1;
        questions.sort((a, b) => {
          const va = a[sort.field] || "";
          const vb = b[sort.field] || "";
          return va < vb ? -dir : va > vb ? dir : 0;
        });
      }
    }

    return questions;
  }

  /**
   * Get a single question by ID.
   * @param {string} id
   * @returns {Promise<object|null>}
   */
  async getQuestion(id) {
    if (this._useDatabase) {
      const { data, error } = await supabase
        .from("questions")
        .select("*")
        .eq("id", id)
        .single();
      if (error && error.code !== "PGRST116") throw error;
      return data || null;
    }
    return questionBankService.getQuestionById(id);
  }

  /**
   * Create a new question.
   * @param {object} questionData
   * @returns {Promise<object>}
   */
  async createQuestion(questionData) {
    const now = new Date().toISOString();
    const question = {
      id: questionData.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      subject: questionData.subject || questionData.subjectId || "",
      chapter: questionData.chapter || questionData.chapterId || "",
      lesson: questionData.lesson || questionData.lessonId || "",
      difficulty: questionData.difficulty || "medium",
      year: questionData.year || null,
      exam: questionData.exam || "",
      tags: questionData.tags || [],
      question: questionData.question || "",
      choices: questionData.choices || [],
      correctAnswer: questionData.correctAnswer ?? questionData.correct_answer ?? "",
      explanation: questionData.explanation || "",
      references: questionData.references || "",
      images: questionData.images || [],
      status: questionData.status || "draft",
      created_at: now,
      updated_at: now,
    };

    if (this._useDatabase) {
      const { data, error } = await supabase
        .from("questions")
        .insert(question)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    questionBankService.addQuestion(question);
    return question;
  }

  /**
   * Update an existing question.
   * @param {string} id
   * @param {object} updates
   * @returns {Promise<object>}
   */
  async updateQuestion(id, updates) {
    const updateData = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // Map camelCase to snake_case for DB
    if (updates.subjectId) { updateData.subject = updates.subjectId; delete updateData.subjectId; }
    if (updates.chapterId) { updateData.chapter = updates.chapterId; delete updateData.chapterId; }
    if (updates.lessonId) { updateData.lesson = updates.lessonId; delete updateData.lessonId; }
    if (updates.correctAnswer !== undefined) { updateData.correct_answer = updates.correctAnswer; delete updateData.correctAnswer; }

    if (this._useDatabase) {
      const { data, error } = await supabase
        .from("questions")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    questionBankService.updateQuestion(id, updates);
    return questionBankService.getQuestionById(id);
  }

  /**
   * Delete a question.
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteQuestion(id) {
    if (this._useDatabase) {
      const { error } = await supabase.from("questions").delete().eq("id", id);
      if (error) throw error;
      return true;
    }
    return questionBankService.deleteQuestion(id);
  }

  /**
   * Duplicate a question.
   * @param {string} id
   * @returns {Promise<object>}
   */
  async duplicateQuestion(id) {
    const original = await this.getQuestion(id);
    if (!original) throw new Error(`Question "${id}" not found`);

    const duplicate = {
      ...original,
      id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      question: `${original.question} (สำเนา)`,
      status: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Remove DB-specific fields
    delete duplicate.id;
    delete duplicate.created_at;
    delete duplicate.updated_at;

    return this.createQuestion(duplicate);
  }

  // ──────────────────────────────────────────────
  //  Bulk Operations
  // ──────────────────────────────────────────────

  /**
   * Import questions from JSON array.
   * @param {Array} questions
   * @returns {Promise<{success: number, errors: Array}>}
   */
  async importQuestions(questions) {
    const result = { success: 0, errors: [] };

    for (let i = 0; i < questions.length; i++) {
      try {
        const q = questions[i];
        if (!q.question) {
          result.errors.push({ index: i, error: "Missing question text" });
          continue;
        }
        await this.createQuestion(q);
        result.success++;
      } catch (err) {
        result.errors.push({ index: i, error: err.message });
      }
    }

    return result;
  }

  /**
   * Bulk delete questions.
   * @param {string[]} ids
   * @returns {Promise<number>}
   */
  async bulkDelete(ids) {
    let deleted = 0;
    for (const id of ids) {
      try {
        await this.deleteQuestion(id);
        deleted++;
      } catch {
        // skip errors
      }
    }
    return deleted;
  }

  /**
   * Bulk update status.
   * @param {string[]} ids
   * @param {string} status
   * @returns {Promise<number>}
   */
  async bulkUpdateStatus(ids, status) {
    let updated = 0;
    for (const id of ids) {
      try {
        await this.updateQuestion(id, { status });
        updated++;
      } catch {
        // skip errors
      }
    }
    return updated;
  }

  // ──────────────────────────────────────────────
  //  Stats & Metadata
  // ──────────────────────────────────────────────

  /**
   * Get question bank statistics.
   * @returns {Promise<object>}
   */
  async getStats() {
    if (this._useDatabase) {
      const { data, error } = await supabase.from("questions").select("*");
      if (error) throw error;
      return this._computeStats(data || []);
    }
    return questionBankService.getStats();
  }

  _computeStats(questions) {
    const stats = {
      total: questions.length,
      bySubject: {},
      byDifficulty: {},
      byStatus: {},
      byYear: {},
      byExam: {},
      withImages: 0,
      withExplanation: 0,
    };

    questions.forEach((q) => {
      if (q.subject) stats.bySubject[q.subject] = (stats.bySubject[q.subject] || 0) + 1;
      if (q.difficulty) stats.byDifficulty[q.difficulty] = (stats.byDifficulty[q.difficulty] || 0) + 1;
      if (q.status) stats.byStatus[q.status] = (stats.byStatus[q.status] || 0) + 1;
      if (q.year) stats.byYear[q.year] = (stats.byYear[q.year] || 0) + 1;
      if (q.exam) stats.byExam[q.exam] = (stats.byExam[q.exam] || 0) + 1;
      if (q.images && q.images.length > 0) stats.withImages++;
      if (q.explanation && q.explanation.trim()) stats.withExplanation++;
    });

    return stats;
  }

  /**
   * Get all unique tags.
   * @returns {Promise<string[]>}
   */
  async getAllTags() {
    if (this._useDatabase) {
      const { data, error } = await supabase.from("questions").select("tags");
      if (error) throw error;
      const tagSet = new Set();
      (data || []).forEach((q) => {
        if (q.tags) q.tags.forEach((t) => tagSet.add(t));
      });
      return Array.from(tagSet).sort();
    }
    return questionBankService.getAllTags();
  }

  /**
   * Get all unique years.
   * @returns {Promise<number[]>}
   */
  async getAllYears() {
    if (this._useDatabase) {
      const { data, error } = await supabase
        .from("questions")
        .select("year")
        .not("year", "is", null)
        .order("year", { ascending: false });
      if (error) throw error;
      const years = [...new Set((data || []).map((q) => q.year))];
      return years.sort((a, b) => b - a);
    }
    return questionBankService.getAllYears();
  }
}

// Singleton instance
const questionAdminService = new QuestionAdminService();
export default questionAdminService;