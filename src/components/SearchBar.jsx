function SearchBar({
  value,
  onChange,
}) {
  return (
    <div className="large-search">

      <span className="large-search-icon">
        ⌕
      </span>

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by movie, genre, director or actor..."
      />

      {value && (
        <button
          className="large-search-clear"
          onClick={() => onChange('')}
        >
          Clear
        </button>
      )}

    </div>
  );
}

export default SearchBar;