import SimilarityAnalysisLoader from './SimilarityAnalysisLoader';
import DuplicateDetectionBanner from './DuplicateDetectionBanner';
import SimilarityResultItem from './SimilarityResultItem';
import {
  toSimilarityPercent,
  getMaxSimilarityPercent,
  isMeaningfulSimilarity,
} from '../utils/similarity';
import styles from './SimilarityResultsPanel.module.css';

function SimilarityResultsPanel({
  loading,
  results = [],
  skeletonCount = 3,
  inputText = '',
  inputCategory,
}) {
  if (loading) {
    return <SimilarityAnalysisLoader skeletonCount={skeletonCount} />;
  }

  if (!results.length) {
    return (
      <div className={styles.originalityCard}>
        <div className={styles.originalityIcon} aria-hidden="true">✅</div>
        <div>
          <h3>Highly Original Idea</h3>
          <p>No meaningful similar projects were found in the current database. Your idea appears unique and has a low duplicate risk.</p>
        </div>
      </div>
    );
  }

  const meaningfulResults = results.filter((match) =>
    isMeaningfulSimilarity(toSimilarityPercent(match.similarity, match.score))
  );

  if (!meaningfulResults.length) {
    return (
      <div className={styles.originalityCard}>
        <div className={styles.originalityIcon} aria-hidden="true">✅</div>
        <div>
          <h3>Highly Original Idea</h3>
          <p>No meaningful similar projects were found in the current database. Your idea appears unique and has a low duplicate risk.</p>
        </div>
      </div>
    );
  }

  const maxPercent = getMaxSimilarityPercent(meaningfulResults);

  return (
    <div className={styles.wrapper}>
      <DuplicateDetectionBanner maxPercent={maxPercent} />
      <div className={styles.panel}>
        {meaningfulResults.map((match, index) => (
          <SimilarityResultItem
            key={match.idea?.id ?? `match-${index}`}
            match={match}
            index={index}
            inputText={inputText}
            inputCategory={inputCategory}
          />
        ))}
      </div>
    </div>
  );
}

export default SimilarityResultsPanel;
