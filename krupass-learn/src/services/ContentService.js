/**
 * ContentService
 * 
 * Centralized service for accessing all learning content.
 * UI components must NOT import data files directly.
 * 
 * API:
 *   getSubjects()               → Array of subject groups (gor, khor)
 *   getChapters(subject)        → Array of chapters in a subject
 *   getLessons(subject, chapter) → Array of lessons in a chapter
 *   getLesson(subject, chapter, lessonId) → Single lesson object
 *   getPlannerData()            → Study planner data
 *   getSubjectById(id)          → Single subject by ID ("gor" | "khor")
 */

import { gorData } from "../data/gor/index.js";
import { khorData } from "../data/khor/index.js";
import { plannerData } from "../data/plannerData.js";

class ContentService {
  constructor() {
    this._subjects = [gorData, khorData];
    this._subjectMap = { gor: gorData, khor: khorData };
    this._chapterMap = {};

    // Build flattened chapter lookup: "gor1" → gor1, "khor5" → khor5
    this._subjects.forEach((subject) => {
      subject.topics.forEach((chapter) => {
        this._chapterMap[chapter.id] = chapter;
      });
    });
  }

  /**
   * Returns all subject groups (gor, khor) with their metadata and chapters.
   * @returns {Array<{id, label, fullTitle, score, color, lightColor, bg, border, topics}>}
   */
  getSubjects() {
    return this._subjects;
  }

  /**
   * Returns all subjects as a flat array (same as getSubjects).
   * Used by NavigationBar and similar components.
   * @returns {Array}
   */
  getSections() {
    return this._subjects;
  }

  /**
   * Returns chapters for a given subject ID.
   * @param {string} subjectId - "gor" | "khor"
   * @returns {Array<{id, icon, title, score, subtopics}>}
   */
  getChapters(subjectId) {
    const subject = this._subjectMap[subjectId];
    if (!subject) return [];
    return subject.topics;
  }

  /**
   * Returns all lessons in a given chapter.
   * @param {string} subjectId - "gor" | "khor"
   * @param {string} chapterId - e.g. "gor1", "khor5"
   * @returns {Array<{id, title, quick, easy, medium, hard, tip}>}
   */
  getLessons(subjectId, chapterId) {
    const subject = this._subjectMap[subjectId];
    if (!subject) return [];
    const chapter = subject.topics.find((t) => t.id === chapterId);
    if (!chapter) return [];
    return chapter.subtopics;
  }

  /**
   * Returns a single lesson by subject, chapter, and lesson ID.
   * @param {string} subjectId - "gor" | "khor"
   * @param {string} chapterId - e.g. "gor1", "khor5"
   * @param {string} lessonId - e.g. "g1s1", "k5s2"
   * @returns {object|null}
   */
  getLesson(subjectId, chapterId, lessonId) {
    const lessons = this.getLessons(subjectId, chapterId);
    return lessons.find((l) => l.id === lessonId) || null;
  }

  /**
   * Returns a single subject group by ID.
   * @param {string} id - "gor" | "khor"
   * @returns {object|null}
   */
  getSubjectById(id) {
    return this._subjectMap[id] || null;
  }

  /**
   * Returns the planner / study schedule data.
   * @returns {object}
   */
  getPlannerData() {
    return plannerData;
  }

  /**
   * Returns all lessons across all subjects in a flat array.
   * Used for building search indexes.
   * @returns {Array<{sectionId, sectionLabel, topicId, topicTitle, subId, subTitle, searchText}>}
   */
  getAllLessonsFlat() {
    const items = [];
    this._subjects.forEach((section) => {
      section.topics.forEach((topic) => {
        topic.subtopics.forEach((sub) => {
          items.push({
            sectionId: section.id,
            sectionLabel: section.label,
            topicId: topic.id,
            topicTitle: topic.title,
            subId: sub.id,
            subTitle: sub.title,
            searchText: `${section.label} ${topic.title} ${sub.title} ${sub.quick || ""} ${sub.easy || ""}`,
          });
        });
      });
    });
    return items;
  }
}

// Singleton instance
const contentService = new ContentService();
export default contentService;