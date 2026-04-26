const STATUSES = ['all', 'applied', 'phone-screen', 'interview', 'offer', 'rejected', 'withdrawn'];

/** Toolbar with a text search, status filter dropdown, and add-application button. */
const FilterBar = ({ filterStatus, setFilterStatus, searchQuery, setSearchQuery, onAdd }) => (
  <div className="filter-bar">
    <input
      type="text"
      className="search-input"
      placeholder="Search company or role…"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
    />
    <select
      className="status-select"
      value={filterStatus}
      onChange={(e) => setFilterStatus(e.target.value)}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
        </option>
      ))}
    </select>
    <button type="button" onClick={onAdd} className="btn btn-primary">
      + Add Application
    </button>
  </div>
);

export default FilterBar;
