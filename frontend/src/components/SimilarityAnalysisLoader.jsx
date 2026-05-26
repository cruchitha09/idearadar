import { useEffect, useState } from 'react';
import LoadingSpinner from './LoadingSpinner';
import SimilarityCardSkeleton from './SimilarityCardSkeleton';
import styles from './SimilarityAnalysisLoader.module.css';

const LOADING_MESSAGES = [
  'Analyzing idea...',
  'Generating embeddings...',
  'Comparing with stored projects...',
];

const MESSAGE_INTERVAL_MS = 1800;

function SimilarityAnalysisLoader({ skeletonCount = 3 }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [fadeKey, setFadeKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((current) => (current + 1) % LOADING_MESSAGES.length);
      setFadeKey((key) => key + 1);
    }, MESSAGE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.loader} role="status" aria-live="polite" aria-busy="true">
      <div className={styles.statusRow}>
        <LoadingSpinner size="lg" />
        <p key={fadeKey} className={styles.message}>
          {LOADING_MESSAGES[messageIndex]}
        </p>
      </div>

      <div className={styles.dots} aria-hidden>
        {LOADING_MESSAGES.map((_, index) => (
          <span
            key={index}
            className={`${styles.dot} ${index === messageIndex ? styles.dotActive : ''}`}
          />
        ))}
      </div>

      <div className={styles.skeletonList}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <SimilarityCardSkeleton key={index} index={index} />
        ))}
      </div>
    </div>
  );
}

export default SimilarityAnalysisLoader;
