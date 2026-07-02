"use client";

export default function BookmarkButton({ isBookmarked, onClick }) {
  return (
    <button
      className="bookmark-btn"
      onClick={onClick}
      aria-pressed={isBookmarked}
      title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
    >
      {isBookmarked ? "⭐" : "☆"}
    </button>
  );
}
