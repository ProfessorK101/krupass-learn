/**
 * AdminService
 *
 * Content Management System (CMS) service.
 * Provides CRUD operations for subjects, chapters, lessons, and questions.
 * Supports dual-mode: Supabase DB (production) and localStorage (demo/fallback).
 *
 * Milestone 9 — Content Management System
 */

import supabase, { isDemoMode } from "../lib/supabase.js";
import contentService from "./ContentService.js";

const STORAGE_PREFIX = "kp_cms_";

class AdminService {
  constructor() {
    this._cache = {
      subjects: null,
      chapters: {},
      lessons: {},
    };
  }

  // ──────────────────────────────────────────────
  //  Helper: Determine storage backend
  // ──────────────────────────────────────────────

  _useDatabase() {
    return !isDemoMode;
  }

  // ──────────────────────────────────────────────
  //  Subjects
  // ──────────────────────────────────────────────

  /**
   * Get all subjects.
   * @returns {Promise<Array>}
   */
  async getSubjects() {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      this._cache.subjects = data;
      return data;
    }
    // Fallback: return from static content
    return contentService.getSubjects().map((s, i) => ({
      ...s,
      sort_order: i,
      is_active: true,
    }));
  }

  /**
   * Create a new subject.
   * @param {object} subjectData
   * @returns {Promise<object>}
   */
  async createSubject(subjectData) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("subjects")
        .insert({
          id: subjectData.id,
          label: subjectData.label,
          full_title: subjectData.fullTitle || subjectData.full_title,
          color: subjectData.color || "#333333",
          light_color: subjectData.lightColor || subjectData.light_color || "#666666",
          bg: subjectData.bg || "#ffffff",
          border: subjectData.border || "#cccccc",
          sort_order: subjectData.sort_order || 0,
          is_active: subjectData.is_active !== false,
        })
        .select()
        .single();
      if (error) throw error;
      this._cache.subjects = null; // invalidate cache
      return data;
    }
    // Fallback: store in localStorage
    return this._localCreate("subjects", subjectData);
  }

  /**
   * Update a subject.
   * @param {string} id
   * @param {object} updates
   * @returns {Promise<object>}
   */
  async updateSubject(id, updates) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("subjects")
        .update({ ...updates, updated_at: new Date() })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      this._cache.subjects = null;
      return data;
    }
    return this._localUpdate("subjects", id, updates);
  }

  /**
   * Delete a subject.
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteSubject(id) {
    if (this._useDatabase()) {
      const { error } = await supabase.from("subjects").delete().eq("id", id);
      if (error) throw error;
      this._cache.subjects = null;
      return true;
    }
    return this._localDelete("subjects", id);
  }

  // ──────────────────────────────────────────────
  //  Chapters
  // ──────────────────────────────────────────────

  /**
   * Get chapters for a subject.
   * @param {string} subjectId
   * @returns {Promise<Array>}
   */
  async getChapters(subjectId) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("chapters")
        .select("*")
        .eq("subject_id", subjectId)
        .order("sort_order");
      if (error) throw error;
      this._cache.chapters[subjectId] = data;
      return data;
    }
    // Fallback: from static content
    const subject = contentService.getSubjectById(subjectId);
    if (!subject) return [];
    return subject.topics.map((t, i) => ({
      id: t.id,
      subject_id: subjectId,
      icon: t.icon || "📖",
      title: t.title,
      score: t.score || 0,
      sort_order: i,
      is_active: true,
    }));
  }

  /**
   * Create a new chapter.
   * @param {object} chapterData
   * @returns {Promise<object>}
   */
  async createChapter(chapterData) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("chapters")
        .insert({
          id: chapterData.id,
          subject_id: chapterData.subject_id || chapterData.subjectId,
          icon: chapterData.icon || "📖",
          title: chapterData.title,
          score: chapterData.score || 0,
          sort_order: chapterData.sort_order || 0,
          is_active: chapterData.is_active !== false,
        })
        .select()
        .single();
      if (error) throw error;
      this._cache.chapters[chapterData.subject_id] = null;
      return data;
    }
    return this._localCreate("chapters", chapterData);
  }

  /**
   * Update a chapter.
   * @param {string} id
   * @param {object} updates
   * @returns {Promise<object>}
   */
  async updateChapter(id, updates) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("chapters")
        .update({ ...updates, updated_at: new Date() })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      this._cache.chapters = {};
      return data;
    }
    return this._localUpdate("chapters", id, updates);
  }

  /**
   * Delete a chapter.
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteChapter(id) {
    if (this._useDatabase()) {
      const { error } = await supabase.from("chapters").delete().eq("id", id);
      if (error) throw error;
      this._cache.chapters = {};
      return true;
    }
    return this._localDelete("chapters", id);
  }

  // ──────────────────────────────────────────────
  //  Lessons
  // ──────────────────────────────────────────────

  /**
   * Get lessons for a chapter.
   * @param {string} chapterId
   * @returns {Promise<Array>}
   */
  async getLessons(chapterId) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("chapter_id", chapterId)
        .order("id");
      if (error) throw error;
      this._cache.lessons[chapterId] = data;
      return data;
    }
    // Fallback: extract from static content
    const allSubjects = contentService.getSubjects();
    for (const subject of allSubjects) {
      for (const topic of subject.topics) {
        if (topic.id === chapterId) {
          return topic.subtopics.map((sub) => ({
            id: sub.id,
            chapter_id: chapterId,
            title: sub.title,
            quick: sub.quick || "",
            easy: sub.easy || "",
            medium: sub.medium || "",
            hard: sub.hard || "",
            tip: sub.tip || "",
            status: "published",
            version: 1,
          }));
        }
      }
    }
    return [];
  }

  /**
   * Get a single lesson by ID.
   * @param {string} lessonId
   * @returns {Promise<object|null>}
   */
  async getLesson(lessonId) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("lessons")
        .select("*")
        .eq("id", lessonId)
        .single();
      if (error && error.code !== "PGRST116") throw error;
      return data || null;
    }
    // Fallback: search static content
    const allSubjects = contentService.getSubjects();
    for (const subject of allSubjects) {
      for (const topic of subject.topics) {
        for (const sub of topic.subtopics) {
          if (sub.id === lessonId) {
            return {
              id: sub.id,
              chapter_id: topic.id,
              title: sub.title,
              quick: sub.quick || "",
              easy: sub.easy || "",
              medium: sub.medium || "",
              hard: sub.hard || "",
              tip: sub.tip || "",
              status: "published",
              version: 1,
            };
          }
        }
      }
    }
    return null;
  }

  /**
   * Create a new lesson.
   * @param {object} lessonData
   * @returns {Promise<object>}
   */
  async createLesson(lessonData) {
    if (this._useDatabase()) {
      const { data, error } = await supabase
        .from("lessons")
        .insert({
          id: lessonData.id,
          chapter_id: lessonData.chapter_id || lessonData.chapterId,
          title: lessonData.title,
          quick: lessonData.quick || "",
          easy: lessonData.easy || "",
          medium: lessonData.medium || "",
          hard: lessonData.hard || "",
          tip: lessonData.tip || "",
          status: lessonData.status || "draft",
          version: 1,
        })
        .select()
        .single();
      if (error) throw error;
      this._cache.lessons[lessonData.chapter_id] = null;
      return data;
    }
    return this._localCreate("lessons", lessonData);
  }

  /**
   * Update a lesson.
   * @param {string} id
   * @param {object} updates
   * @returns {Promise<object>}
   */
  async updateLesson(id, updates) {
    if (this._useDatabase()) {
      const updateData = {
        ...updates,
        updated_at: new Date(),
        version: updates.version ? updates.version : undefined,
      };
      // Increment version if content changed
      if (updates.quick || updates.easy || updates.medium || updates.hard || updates.tip) {
        const current = await this.getLesson(id);
        updateData.version = (current?.version || 1) + 1;
      }
      const { data, error } = await supabase
        .from("lessons")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      this._cache.lessons = {};
      return data;
    }
    return this._localUpdate("lessons", id, updates);
  }

  /**
   * Publish a lesson (set status to published).
   * @param {string} id
   * @returns {Promise<object>}
   */
  async publishLesson(id) {
    return this.updateLesson(id, {
      status: "published",
      published_at: new Date(),
    });
  }

  /**
   * Delete a lesson.
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteLesson(id) {
    if (this._useDatabase()) {
      const { error } = await supabase.from("lessons").delete().eq("id", id);
      if (error) throw error;
      this._cache.lessons = {};
      return true;
    }
    return this._localDelete("lessons", id);
  }

  // ──────────────────────────────────────────────
  //  Content Stats
  // ──────────────────────────────────────────────

  /**
   * Get content statistics for admin dashboard.
   * @returns {Promise<object>}
   */
  async getContentStats() {
    const subjects = await this.getSubjects();
    let totalChapters = 0;
    let totalLessons = 0;
    let publishedLessons = 0;
    let draftLessons = 0;

    for (const subject of subjects) {
      const chapters = await this.getChapters(subject.id);
      totalChapters += chapters.length;
      for (const chapter of chapters) {
        const lessons = await this.getLessons(chapter.id);
        totalLessons += lessons.length;
        publishedLessons += lessons.filter((l) => l.status === "published").length;
        draftLessons += lessons.filter((l) => l.status === "draft").length;
      }
    }

    return {
      totalSubjects: subjects.length,
      totalChapters,
      totalLessons,
      publishedLessons,
      draftLessons,
      archivedLessons: totalLessons - publishedLessons - draftLessons,
    };
  }

  // ──────────────────────────────────────────────
  //  localStorage Fallback Helpers
  // ──────────────────────────────────────────────

  _getLocalData(key) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _setLocalData(key, data) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
    } catch (e) {
      console.warn("AdminService: localStorage write failed", e);
    }
  }

  _localCreate(collection, data) {
    const items = this._getLocalData(collection);
    const item = {
      ...data,
      id: data.id || `${collection}_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    items.push(item);
    this._setLocalData(collection, items);
    return item;
  }

  _localUpdate(collection, id, updates) {
    const items = this._getLocalData(collection);
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) throw new Error(`${collection} with id "${id}" not found`);
    items[index] = { ...items[index], ...updates, updated_at: new Date().toISOString() };
    this._setLocalData(collection, items);
    return items[index];
  }

  _localDelete(collection, id) {
    const items = this._getLocalData(collection);
    const filtered = items.filter((i) => i.id !== id);
    if (filtered.length === items.length) return false;
    this._setLocalData(collection, filtered);
    return true;
  }
}

// Singleton instance
const adminService = new AdminService();
export default adminService;