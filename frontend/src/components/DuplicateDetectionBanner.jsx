import { getDuplicateDetectionVerdict } from '../utils/similarity';
import styles from './DuplicateDetectionBanner.module.css';

const ICONS = {
  danger: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  caution: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  ),
};

function DuplicateDetectionBanner({ maxPercent }) {
  const verdict = getDuplicateDetectionVerdict(maxPercent);
  const { type, title, message } = verdict;

  return (
    <div
      className={`${styles.banner} ${styles[type]}`}
      role="alert"
      aria-live="polite"
    >
      <div className={styles.iconWrap}>{ICONS[type]}</div>
      <div className={styles.content}>
        <div className={styles.titleRow}>
          <h4 className={styles.title}>{title}</h4>
          <span className={styles.badge}>Top match: {maxPercent}%</span>
        </div>
        <p className={styles.message}>{message}</p>
      </div>
    </div>
  );
}

export default DuplicateDetectionBanner;
