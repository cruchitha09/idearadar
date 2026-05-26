import styles from './Navbar.module.css';

function Navbar({ title, subtitle, theme, onToggleTheme, onLogout, onAuthOpen, user, pages = [], currentPage, onNavigate }) {
  const initials = user ? user.username.slice(0, 2).toUpperCase() : '';

  return (
    <header className={styles.navbar}>
      <div className={styles.brandGroup}>
        <div className={styles.brandRow}>
          <span className={styles.brandIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3.5" />
              <path d="M12 2.5v2.8" />
              <path d="M12 19.7v2.8" />
              <path d="M4.93 4.93l1.98 1.98" />
              <path d="M17.09 17.09l1.98 1.98" />
              <path d="M2.5 12h2.8" />
              <path d="M19.7 12h2.8" />
            </svg>
          </span>
          <h1 className={styles.brand}>{title}</h1>
        </div>
        <div className={styles.metaRow}>
          <p className={styles.subtitle}>{subtitle}</p>
          {user && (
            <div className={styles.userBadge}>
              <span className={styles.avatar}>{initials}</span>
              <span>Welcome, {user.username}</span>
            </div>
          )}
        </div>
        {pages.length > 0 && (
          <nav className={styles.pageNav}>
            {pages.map((page) => (
              <button
                key={page.key}
                type="button"
                className={`${styles.navLink} ${currentPage === page.key ? styles.activeNav : ''}`}
                onClick={() => onNavigate(page.key)}
              >
                {page.label}
              </button>
            ))}
          </nav>
        )}
      </div>
      <div className={styles.controls}>
        {!user ? (
          <button className={styles.button} type="button" onClick={onAuthOpen}>
            <span className={styles.buttonIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            Login / Register
          </button>
        ) : (
          <button className={styles.button} type="button" onClick={onLogout}>
            Logout
          </button>
        )}
        {user && (
          <button className={styles.button} type="button" onClick={onToggleTheme}>
            Switch to {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;
