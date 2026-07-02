"use client";

/**
 * QuestionToolbar
 *
 * Search, filter, and sort toolbar for the question list.
 */
export default function QuestionToolbar({
  filters,
  onFilterChange,
  sort,
  onSortChange,
  searchQuery,
  onSearchChange,
  subjects,
  chapters,
  onRefresh,
}) {
  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const styles = {
    toolbar: {
      display: "flex",
      gap: 10,
      flexWrap: "wrap",
      marginBottom: 16,
      padding: 16,
      background: "#f9fafb",
      borderRadius: 8,
      border: "1.5px solid #e5e7eb",
      alignItems: "center",
    },
    searchInput: {
      flex: 1,
      minWidth: 200,
      padding: "8px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 13,
      fontFamily: "inherit",
    },
    select: {
      padding: "8px 12px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      fontSize: 13,
      fontFamily: "inherit",
      background: "white",
      minWidth: 120,
    },
    refreshBtn: {
      padding: "8px 16px",
      borderRadius: 6,
      border: "1.5px solid #d1d5db",
      background: "white",
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
    },
    label: { fontSize: 12, color: "#6b7280", marginRight: 4 },
  };

  return (
    <div style={styles.toolbar}>
      <input
        style={styles.searchInput}
        type="text"
        placeholder="🔍 ค้นหาข้อคำถาม, คำอธิบาย, หรือแท็ก..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select
        style={styles.select}
        value={filters.subject || ""}
        onChange={(e) => handleChange("subject", e.target.value)}
      >
        <option value="">ทุกวิชา</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>

      <select
        style={styles.select}
        value={filters.difficulty || ""}
        onChange={(e) => handleChange("difficulty", e.target.value)}
      >
        <option value="">ทุกระดับ</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
        <option value="expert">Expert</option>
      </select>

      <select
        style={styles.select}
        value={filters.status || ""}
        onChange={(e) => handleChange("status", e.target.value)}
      >
        <option value="">ทุกสถานะ</option>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </select>

      <select
        style={styles.select}
        value={`${sort.field || "created_at"}-${sort.direction || "desc"}`}
        onChange={(e) => {
          const [field, direction] = e.target.value.split("-");
          onSortChange({ field, direction });
        }}
      >
        <option value="created_at-desc">ล่าสุด ↑</option>
        <option value="created_at-asc">ล่าสุด ↓</option>
        <option value="difficulty-asc">ระดับง่าย → ยาก</option>
        <option value="difficulty-desc">ระดับยาก → ง่าย</option>
        <option value="year-desc">ปีล่าสุด ↑</option>
        <option value="year-asc">ปีล่าสุด ↓</option>
      </select>

      <button style={styles.refreshBtn} onClick={onRefresh}>
        🔄 รีเฟรช
      </button>
    </div>
  );
}