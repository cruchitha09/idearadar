import styles from './SimilarityCardSkeleton.module.css';

function SimilarityCardSkeleton({ index = 0 }) {
  return (
    <article
      className={styles.skeleton}
      style={{ animationDelay: `${index * 90}ms` }}
      aria-hidden
    >
      <div className={styles.accent} />
      <div className={styles.header}>
        <div className={styles.headerMain}>
          <div className={`${styles.line} ${styles.titleLine}`} />
          <div className={`${styles.line} ${styles.badgeLine}`} />
        </div>
        <div className={styles.scoreBlock}>
          <div className={`${styles.line} ${styles.percentLine}`} />
          <div className={`${styles.line} ${styles.labelLine}`} />
        </div>
      </div>
      <div className={`${styles.line} ${styles.descLine}`} />
      <div className={`${styles.line} ${styles.descLine} ${styles.short}`} />
      <div className={styles.progressTrack}>
        <div className={styles.progressFill} />
      </div>
    </article>
  );
}

export default SimilarityCardSkeleton;
