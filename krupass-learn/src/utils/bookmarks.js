export const BOOKMARK_KEY = 'kp_bookmarks';

export function getBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.warn('getBookmarks failed', e);
    return {};
  }
}

export function toggleBookmark(sectionId, topicId, subId) {
  const bookmarks = getBookmarks();
  const key = `${sectionId}:${topicId}:${subId}`;
  
  if (bookmarks[key]) {
    delete bookmarks[key];
  } else {
    bookmarks[key] = true;
  }
  
  try {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarks));
  } catch (e) {
    console.warn('toggleBookmark save failed', e);
  }
  
  return bookmarks;
}

export function isBookmarked(sectionId, topicId, subId) {
  const bookmarks = getBookmarks();
  return !!bookmarks[`${sectionId}:${topicId}:${subId}`];
}
