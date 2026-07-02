/**
 * SearchService
 *
 * Provides full-text search across all learning content.
 * Delegates to Fuse.js for fuzzy matching.
 *
 * API:
 *   buildIndex()    → Rebuilds the search index from ContentService data
 *   search(query)   → Returns matching results array
 */

import Fuse from "fuse.js";
import contentService from "./ContentService.js";

class SearchService {
  constructor() {
    this._index = null;
  }

  /**
   * Build or rebuild the search index from current content data.
   * Must be called once before search() can be used.
   * @returns {{fuse: Fuse, items: Array}}
   */
  buildIndex() {
    const items = contentService.getAllLessonsFlat();

    this._index = {
      fuse: new Fuse(items, {
        keys: ["searchText", "topicTitle", "subTitle"],
        threshold: 0.4,
        minMatchCharLength: 2,
      }),
      items,
    };

    return this._index;
  }

  /**
   * Search for matching lessons.
   * buildIndex() must be called at least once before this.
   * @param {string} query - Search query string
   * @returns {Array<{sectionId, sectionLabel, topicId, topicTitle, subId, subTitle}>}
   */
  search(query) {
    if (!this._index) {
      this.buildIndex();
    }
    if (!query || !query.trim()) return [];
    const results = this._index.fuse.search(query);
    return results.map((r) => r.item);
  }

  /**
   * Returns the raw index data (for debugging / cache inspection).
   */
  getIndex() {
    return this._index;
  }
}

// Singleton instance
const searchService = new SearchService();
export default searchService;