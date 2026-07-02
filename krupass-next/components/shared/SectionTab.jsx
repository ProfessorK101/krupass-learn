"use client";

export default function SectionTab({ section, isActive, onSelect }) {
  return (
    <button
      className={`section-tab ${isActive ? "section-tab--active" : ""}`}
      onClick={() => onSelect(section.id)}
      aria-pressed={isActive}
      title={`Switch to ${section.label}`}
      style={{ "--section-color": section.color }}
    >
      <span className="section-tab__text">{section.label}</span>
      <span className="section-tab__score">{section.score}</span>
    </button>
  );
}
