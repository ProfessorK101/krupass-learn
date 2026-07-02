/**
 * BookmarkService
 *
 * Manages bookmarked lessons persisted to localStorage.
 * Syncs with Supabase when user is logged in.
 *
 * API:
 *   getBookmarks()                → Returns bookmarks object { "gor:gor1:g1s1": true, ... }
 *   addBookmark(s, ch, l)         → Add a bookmark
 *   removeBookmark(s, ch, l)      → Remove a bookmark
 *   toggleBookmark(s, ch, l)      → Toggle bookmark state, returns updated bookmarks
 *   isBookmarked(s, ch, l)        → Check if a lesson is bookmarked
 *   getAll()                      → Returns all bookmark entries as array
 *   syncToSupabase(userId)        → Upload local bookmarks to Supabase
 *   loadFromSupabase(userId)      → Download bookmarks from Supabase
 *   mergeWithSupabase(userId)     → Smart merge: local + remote
 */

const STORAGE_KEY = "kp_bookmarks";

class BookmarkService {
  /**
   * Load bookmarks from localStorage.
   * @returns {object}
   */
  getBookmarks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn("BookmarkService: failed to parse bookmarks", e);
      return {};
    }
  }

  /**
   * Save bookmarks to localStorage.
   * @param {object} bookmarks
   */
  _save(bookmarks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn("BookmarkService: failed to save bookmarks", e);
    }
  }

  /**
   * Build the storage key for a lesson.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   * @returns {string}
   */
  _key(sectionId, chapterId, lessonId) {
    return `${sectionId}:${chapterId}:${lessonId}`;
  }

  /**
   * Add a bookmark.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   */
  addBookmark(sectionId, chapterId, lessonId) {
    const bookmarks = this.getBookmarks();
    bookmarks[this._key(sectionId, chapterId, lessonId)] = true;
    this._save(bookmarks);
  }

  /**
   * Remove a bookmark.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   */
  removeBookmark(sectionId, chapterId, lessonId) {
    const bookmarks = this.getBookmarks();
    delete bookmarks[this._key(sectionId, chapterId, lessonId)];
    this._save(bookmarks);
  }

  /**
   * Toggle bookmark state. Returns the updated bookmarks object.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   * @returns {object} Updated bookmarks
   */
  toggleBookmark(sectionId, chapterId, lessonId) {
    const bookmarks = this.getBookmarks();
    const key = this._key(sectionId, chapterId, lessonId);

    if (bookmarks[key]) {
      delete bookmarks[key];
    } else {
      bookmarks[key] = true;
    }

    this._save(bookmarks);
    return bookmarks;
  }

  /**
   * Check if a lesson is bookmarked.
   * @param {string} sectionId
   * @param {string} chapterId
   * @param {string} lessonId
   * @returns {boolean}
   */
  isBookmarked(sectionId, chapterId, lessonId) {
    const bookmarks = this.getBookmarks();
    return !!bookmarks[this._key(sectionId, chapterId, lessonId)];
  }

  /**
   * Get all bookmarks as an array of key-value pairs.
   * @returns {Array<{key: string, sectionId: string, chapterId: string, lessonId: string}>}
   */
  getAll() {
    const bookmarks = this.getBookmarks();
    return Object.keys(bookmarks).map((key) => {
      const parts = key.split(":");
      return {
        key,
        sectionId: parts[0] || "",
        chapterId: parts[1] || "",
        lessonId: parts[2] || "",
      };
    });
  }

  /**
   * Sync local bookmarks to Supabase.
   * @param {string} userId
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async syncToSupabase(userId) {
    try {
      const { isDemoMode } = await import("../lib/supabase.js");
      if (isDemoMode) {
        return { success: true, error: null };
      }

      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      );

      const bookmarks = this.getBookmarks();
      const { error } = await supabase
        .from("bookmarks")
        .upsert({ user_id: userId, data: bookmarks });

      if (error) {
        return { success: false, error };
      }
      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: err };
    }
  }

  /**
   * Load bookmarks from Supabase.
   * @param {string} userId
   * @returns {Promise<{success: boolean, error: Error|null, bookmarks: object}>}
   */
  async loadFromSupabase(userId) {
    try {
      const { isDemoMode } = await import("../lib/supabase.js");
      if (isDemoMode) {
        return { success: true, error: null, bookmarks: {} };
      }

      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      );

      const { data, error } = await supabase
        .from("bookmarks")
        .select("data")
        .eq("user_id", userId)
        .single();

      if (error && error.code === "PGRST116") {
        // No bookmarks yet
        return { success: true, error: null, bookmarks: {} };
      }

      if (error) {
        return { success: false, error, bookmarks: {} };
      }

      return { success: true, error: null, bookmarks: data?.data || {} };
    } catch (err) {
      return { success: false, error: err, bookmarks: {} };
    }
  }

  /**
   * Smart merge: load from Supabase, merge with local, save merged result.
   * @param {string} userId
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async mergeWithSupabase(userId) {
    try {
      const remote = await this.loadFromSupabase(userId);
      if (!remote.success) {
        return { success: false, error: remote.error };
      }

      const local = this.getBookmarks();
      const merged = { ...remote.bookmarks, ...local };

      this._save(merged);
      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: err };
    }
  }
}

// Singleton instance
const bookmarkService = new BookmarkService();
export default bookmarkService;