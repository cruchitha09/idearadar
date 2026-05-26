/**
 * Normalize similarity to 0–100 display percent.
 * API may return 0.82 (fraction) or 82 (already percent).
 */
export function toSimilarityPercent(similarity, score) {
  const raw = similarity ?? score ?? 0;
  const n = Number(raw);
  if (Number.isNaN(n) || n < 0) return 0;
  if (n > 0 && n <= 1) return Math.round(n * 100);
  return Math.round(Math.min(n, 100));
}

export const MIN_MEANINGFUL_SIMILARITY = 15;

export function getSimilarityRange(percent) {
  if (percent >= 71) return 'high';
  if (percent >= 40) return 'medium';
  if (percent >= MIN_MEANINGFUL_SIMILARITY) return 'low';
  return 'hidden';
}

export function getSimilarityLabel(percent) {
  if (percent >= 71) return 'Highly Similar';
  if (percent >= 40) return 'Moderately Similar';
  if (percent >= MIN_MEANINGFUL_SIMILARITY) return 'Low Relevance';
  return 'Unique Idea';
}

export function isMeaningfulSimilarity(percent) {
  return percent >= MIN_MEANINGFUL_SIMILARITY;
}

/** Highest match % from an array of similarity result items. */
export function getMaxSimilarityPercent(results = []) {
  if (!results.length) return 0;
  return Math.max(
    ...results.map((item) => toSimilarityPercent(item.similarity, item.score))
  );
}

/**
 * Duplicate-detection banner thresholds (UI only; does not alter NLP scoring).
 * > 80% danger | 50–80% caution | < 50% success
 */
export function getDuplicateDetectionVerdict(maxPercent) {
  if (maxPercent > 80) {
    return {
      type: 'danger',
      title: 'Highly similar match',
      message: 'This idea is highly similar to an existing submission.',
    };
  }
  if (maxPercent >= 50) {
    return {
      type: 'caution',
      title: 'Moderate overlap detected',
      message:
        'This idea overlaps with existing submissions. Consider refining your concept to stand out.',
    };
  }
  return {
    type: 'success',
    title: 'Strong originality',
    message:
      'Your idea appears distinctive compared to stored submissions. Low duplicate risk detected.',
  };
}
