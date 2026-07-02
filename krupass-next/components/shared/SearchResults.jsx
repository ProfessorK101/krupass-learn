"use client";

export default function SearchResults({ results, onSelectResult }) {
  if (!results || results.length === 0) {
    return null;
  }

  return (
    <div className="search-results">
      <div className="search-results-header">
        พบ {results.length} ผล
      </div>
      <div className="search-results-list">
        {results.slice(0, 20).map((item) => (
          <button
            key={`${item.sectionId}:${item.topicId}:${item.subId}`}
            className="search-result-item"
            onClick={() => onSelectResult(item)}
          >
            <div className="search-result-section">{item.sectionLabel}</div>
            <div className="search-result-topic">{item.topicTitle}</div>
            <div className="search-result-sub">{item.subTitle}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
