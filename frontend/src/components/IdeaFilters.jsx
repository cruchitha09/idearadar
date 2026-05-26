import { ALL_CATEGORIES } from '../utils/filterIdeas';
import styles from './IdeaFilters.module.css';

function IdeaFilters({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  categoryOptions = [],
  totalCount = 0,
  filteredCount = 0,
  onClear,
}) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || categoryFilter !== ALL_CATEGORIES;

  return (
    <section className={styles.filters} aria-label="Filter ideas">
      <div className={styles.controls}>
        <label className={styles.searchField}>
          <span className={styles.searchIcon} aria-hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3-3" strokeLinecap="round" />
            </svg>
          </span>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search by title or description…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search ideas"
          />
        </label>

        <label className={styles.selectField}>
          <span className={styles.selectLabel}>Category</span>
          <select
            className={styles.select}
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
          >
            <option value={ALL_CATEGORIES}>All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.meta}>
        <p className={styles.count} role="status" aria-live="polite">
          {filteredCount === totalCount ? (
            <>
              Showing <strong>{filteredCount}</strong>
              {filteredCount === 1 ? ' idea' : ' ideas'}
            </>
          ) : (
            <>
              Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong> ideas
            </>
          )}
        </p>
        {hasActiveFilters && onClear && (
          <button type="button" className={styles.clearButton} onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}

export default IdeaFilters;
