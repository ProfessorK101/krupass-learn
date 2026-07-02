"use client";

import { useState } from "react";

export default function SearchInput({ onSearch, onClose }) {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    const q = e.target.value;
    setQuery(q);
    onSearch(q);
  };

  return (
    <div className="search-input-wrapper">
      <input
        type="text"
        className="search-input"
        placeholder="ค้นหาหัวข้อ..."
        value={query}
        onChange={handleChange}
        autoFocus
      />
      {query && (
        <button className="search-clear" onClick={() => { setQuery(""); onSearch(""); onClose?.(); }}>
          ✕
        </button>
      )}
    </div>
  );
}
