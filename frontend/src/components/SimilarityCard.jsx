import { useEffect, useState } from 'react';
import {
  toSimilarityPercent,
  getSimilarityRange,
  getSimilarityLabel,
  isMeaningfulSimilarity,
} from '../utils/similarity';
import styles from './SimilarityCard.module.css';

function SimilarityCard({ idea, similarity, score, index = 0, collapsed = false, onToggle, connectedBelow = false }) {
  const [fill, setFill] = useState(0);

  const percent = toSimilarityPercent(similarity, score);
  const range = getSimilarityRange(percent);
  const label = getSimilarityLabel(percent);
  const isMeaningful = isMeaningfulSimilarity(percent);

  if (!isMeaningful) {
    return null;
  }

  useEffect(() => {
    setFill(0);
    const timer = setTimeout(() => setFill(percent), 80);
    return () => clearTimeout(timer);
  }, [percent]);

  const title = idea?.project_title || idea?.title || `Potential match #${index + 1}`;
  const description = idea?.description || 'Similarity score against another student submission.';
  const category = idea?.category || 'General';

  return (
    <article
      className={`${styles.card} ${styles[range]} ${collapsed ? styles.collapsed : ''} ${connectedBelow ? styles.connectedBelow : ''}`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className={styles.cardAccent} aria-hidden />

      <div className={styles.header}>
        <div className={styles.headerMain}>
          <h3 className={styles.title}>{title}</h3>
          <span className={styles.category}>{category}</span>
        </div>

        <div className={styles.scoreBlock}>
          <span className={`${styles.indicator} ${styles[range]}`} aria-hidden />
          <div className={styles.scoreMeta}>
            <span className={`${styles.percent} ${styles[range]}`}>{percent}%</span>
            <span className={`${styles.label} ${styles[range]}`}>{label}</span>
          </div>
        </div>
      </div>

      {!collapsed ? (
        <>
          <p className={styles.description}>{description}</p>

          <div className={styles.progressSection}>
            <div className={styles.progressHeader}>
              <span className={styles.progressCaption}>Similarity strength</span>
              <span className={styles.progressValue}>{percent}%</span>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${percent}% similar to ${title}`}
            >
              <div
                className={`${styles.progressFill} ${styles[range]}`}
                style={{ width: `${fill}%` }}
              />
            </div>
            <div className={styles.progressScale}>
              <span>0%</span>
              <span>30%</span>
              <span>70%</span>
              <span>100%</span>
            </div>
          </div>
        </>
      ) : (
        <button
          type="button"
          className={styles.expandButton}
          onClick={(e) => {
            e.preventDefault();
            onToggle?.();
          }}
        >
          View details
        </button>
      )}
    </article>
  );
}

export default SimilarityCard;
