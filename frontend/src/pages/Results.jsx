import { useState } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import SimilarityAnalysisLoader from '../components/SimilarityAnalysisLoader';
import SimilarityResultItem from '../components/SimilarityResultItem';
import DuplicateDetectionBanner from '../components/DuplicateDetectionBanner';
import {
  toSimilarityPercent,
  getMaxSimilarityPercent,
  isMeaningfulSimilarity,
} from '../utils/similarity';
import styles from './Results.module.css';

function Results({
  title,
  items = [],
  variant,
  loading = false,
  emptyText = 'No results',
  onDeleteIdea,
  emptyAction,
  inputText = '',
  inputCategory,
}) {
  const [showMore, setShowMore] = useState(false);
  const [showAllLow, setShowAllLow] = useState(false);

  const getPercent = (item) => toSimilarityPercent(item.similarity, item.score);

  const meaningfulResults = items.filter((item) =>
    isMeaningfulSimilarity(getPercent(item))
  );

  const lowItems = meaningfulResults.filter((item) => getPercent(item) < 40);

  const topItems = meaningfulResults.slice(0, 3);
  const moreItems = meaningfulResults.slice(3);

  const maxSimilarity = variant === 'similar' ? getMaxSimilarityPercent(meaningfulResults) : 0;

  const renderSimilarityResults = () => (
    <>
      <DuplicateDetectionBanner maxPercent={maxSimilarity} />
      {topItems.map((item, index) => (
        <SimilarityResultItem
          key={`top-${index}`}
          match={item}
          index={index}
          inputText={inputText}
          inputCategory={inputCategory}
        />
      ))}

      {moreItems.length > 0 && (
        <div className={styles.toggleRow}>
          <button
            type="button"
            className={styles.toggleButton}
            onClick={() => setShowMore((prev) => !prev)}
          >
            {showMore ? 'Hide extra results' : `Show ${moreItems.length} more results`}
          </button>
        </div>
      )}

      {showMore &&
        moreItems.map((item, index) => {
          const s = getPercent(item);
          const isLow = s < 31;
          return (
            <SimilarityResultItem
              key={`more-${index}`}
              match={item}
              index={index + 3}
              inputText={inputText}
              inputCategory={inputCategory}
              collapsed={isLow}
            />
          );
        })}

      {showMore && lowItems.length > 0 && (
        <div className={styles.toggleRow}>
          <button
            type="button"
            className={styles.toggleButtonSecondary}
            onClick={() => setShowAllLow((prev) => !prev)}
          >
            {showAllLow ? 'Hide low-similarity results' : `Show all results (${lowItems.length})`}
          </button>
        </div>
      )}
    </>
  );

  return (
    <div>
      <div className={styles.header}>
        <h2>{title}</h2>
        {loading && <LoadingSpinner />}
      </div>

      {loading ? (
        <SimilarityAnalysisLoader />
      ) : items.length === 0 ? (
        <div className={styles.emptyIllustration}>
          <div className={styles.emptyIcon} aria-hidden="true">
            {variant === 'similar' ? '🔍' : '📘'}
          </div>
          <p className={styles.emptyState}>{emptyText}</p>
          {emptyAction && <div className={styles.emptyAction}>{emptyAction}</div>}
        </div>
      ) : meaningfulResults.length === 0 ? (
        <div className={styles.originalityCard}>
          <div className={styles.originalityIcon} aria-hidden="true">✅</div>
          <div>
            <h3>Highly Original Idea</h3>
            <p>No meaningful similar projects were found in the current database. Your idea appears unique and has a low duplicate risk.</p>
          </div>
        </div>
      ) : (
        <div className={`${styles.list} ${variant === 'similar' ? styles.listFadeIn : ''}`}>
          {variant === 'similar'
            ? renderSimilarityResults()
            : meaningfulResults.map((idea) => {
                const createdDate = idea.created_at
                  ? new Date(idea.created_at).toLocaleDateString()
                  : null;
                return (
                  <article key={idea.id} className={styles.ideaCard}>
                    <div className={styles.ideaMeta}>
                      <span className={styles.categoryBadge}>{idea.category || 'General'}</span>
                      {idea.similarity != null && (
                        <span className={styles.similarityBadge}>
                          {Math.round(idea.similarity)}% match
                        </span>
                      )}
                      {createdDate && <span className={styles.dateBadge}>{createdDate}</span>}
                    </div>
                    <h3 className={styles.ideaTitle}>{idea.project_title}</h3>
                    <p className={styles.ideaDescription}>{idea.description}</p>
                    {onDeleteIdea && (
                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => onDeleteIdea(idea.id)}
                      >
                        Delete
                      </button>
                    )}
                  </article>
                );
              })}
        </div>
      )}
    </div>
  );
}

export default Results;
