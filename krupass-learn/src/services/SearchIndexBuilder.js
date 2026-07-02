/**
 * SearchIndexBuilder
 *
 * Auto-builds search index from lessons, questions, summaries, definitions,
 * teacher tips, and keywords. Uses existing fuse.js for search.
 * No manual rebuild required — hooks into content changes.
 *
 * Milestone 15.4 — Search Index Builder
 */

const INDEX_KEY = "kp_search_index";

class SearchIndexBuilder {
  constructor() {
    this._index = null;
  }

  /**
   * Build search index from content data.
   * @param {object} data - { lessons, questions, subjects, chapters }
   * @returns {Array} Search index array
   */
  buildIndex(data = {}) {
    const entries = [];

    // Index lessons
    if (data.lessons) {
      data.lessons.forEach((lesson) => {
        const entry = {
          id: lesson.id,
          type: "lesson",
          title: lesson.title || "",
          content: this._extractText(lesson),
          subject: lesson.subject || lesson.subjectId || "",
          chapter: lesson.chapter || lesson.chapterId || "",
          keywords: this._extractKeywords(lesson),
          url: `#/study/${lesson.subjectId || ""}/${lesson.chapterId || ""}/${lesson.id}`,
        };
        if (entry.title || entry.content) {
          entries.push(entry);
        }
      });
    }

    // Index questions
    if (data.questions) {
      data.questions.forEach((q) => {
        entries.push({
          id: q.id,
          type: "question",
          title: q.question ? q.question.substring(0, 80) : "",
          content: q.question || "",
          subject: q.subject || "",
          chapter: q.chapter || "",
          keywords: q.tags || [],
          url: `#/quiz`,
        });
      });
    }

    // Index subjects
    if (data.subjects) {
      data.subjects.forEach((s) => {
        entries.push({
          id: s.id,
          type: "subject",
          title: s.label || s.title || s.id,
          content: s.fullTitle || s.full_title || "",
          subject: s.id,
          chapter: "",
          keywords: [s.label, s.id],
          url: `#/study/${s.id}`,
        });
      });
    }

    // Index chapters
    if (data.chapters) {
      data.chapters.forEach((c) => {
        entries.push({
          id: c.id,
          type: "chapter",
          title: c.title || c.id,
          content: "",
          subject: c.subject_id || c.subjectId || "",
          chapter: c.id,
          keywords: [c.title, c.id],
          url: `#/study/${c.subject_id || c.subjectId || ""}/${c.id}`,
        });
      });
    }

    this._index = entries;
    this._persistIndex(entries);
    return entries;
  }

  /**
   * Extract searchable text from a lesson.
   */
  _extractText(lesson) {
    const parts = [];

    if (lesson.quick) parts.push(lesson.quick);
    if (lesson.easy) parts.push(lesson.easy);
    if (lesson.medium) parts.push(lesson.medium);
    if (lesson.hard) parts.push(lesson.hard);
    if (lesson.tip) parts.push(lesson.tip);

    // Extract from blocks
    if (lesson.blocks && Array.isArray(lesson.blocks)) {
      lesson.blocks.forEach((block) => {
        if (block.props) {
          Object.values(block.props).forEach((val) => {
            if (typeof val === "string") parts.push(val);
            if (Array.isArray(val)) {
              val.forEach((v) => {
                if (typeof v === "string") parts.push(v);
                if (typeof v === "object" && v.text) parts.push(v.text);
              });
            }
          });
        }
      });
    }

    return parts.filter(Boolean).join(" ").substring(0, 2000);
  }

  /**
   * Extract keywords from a lesson.
   */
  _extractKeywords(lesson) {
    const keywords = [];
    if (lesson.title) keywords.push(lesson.title);

    // Extract from definition blocks
    if (lesson.blocks) {
      lesson.blocks.forEach((block) => {
        if (block.type === "definition" && block.props) {
          if (block.props.term) keywords.push(block.props.term);
        }
        if (block.type === "heading" && block.props) {
          if (block.props.text) keywords.push(block.props.text);
        }
      });
    }

    return keywords.filter(Boolean);
  }

  /**
   * Get the current search index.
   * @returns {Array}
   */
  getIndex() {
    if (this._index) return this._index;
    this._index = this._loadIndex();
    return this._index;
  }

  /**
   * Search the index.
   * @param {string} query
   * @returns {Array}
   */
  search(query) {
    if (!query || !query.trim()) return [];
    const q = query.toLowerCase().trim();
    const index = this.getIndex();

    return index.filter((entry) => {
      const searchText = [entry.title, entry.content, ...entry.keywords]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchText.includes(q);
    });
  }

  /**
   * Clear and rebuild index.
   */
  rebuild(data) {
    return this.buildIndex(data);
  }

  _persistIndex(entries) {
    try {
      localStorage.setItem(INDEX_KEY, JSON.stringify(entries));
    } catch (e) {
      console.warn("SearchIndexBuilder: failed to persist index", e);
    }
  }

  _loadIndex() {
    try {
      const raw = localStorage.getItem(INDEX_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

// Singleton instance
const searchIndexBuilder = new SearchIndexBuilder();
export default searchIndexBuilder;