import SearchInput from "../../components/shared/SearchInput";
import SearchResults from "../../components/shared/SearchResults";

export default function SearchArea({ onSearch, onClose, results, onSelectResult }) {
  return (
    <div style={{ background: "white", borderTop: "1px solid #e5e7eb", padding: "12px 14px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <SearchInput
          onSearch={onSearch}
          onClose={onClose}
        />
        <SearchResults
          results={results}
          onSelectResult={onSelectResult}
        />
      </div>
    </div>
  );
}