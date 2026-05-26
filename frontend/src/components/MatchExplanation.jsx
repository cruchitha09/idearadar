import { resolveMatchExplanation } from '../utils/matchExplanation';
import styles from './MatchExplanation.module.css';

function MatchExplanation({
  matchingConcepts,
  matchExplanation,
  inputText = '',
  candidateText = '',
  inputCategory,
  candidateCategory,
}) {
  const { concepts, lead } = resolveMatchExplanation({
    matchingConcepts,
    matchExplanation,
    inputText,
    candidateText,
    inputCategory,
    candidateCategory,
  });

  return (
    <aside className={styles.explanation} aria-label="Match explanation">
      <div className={styles.header}>
        <span className={styles.icon} aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 19h14M8 16h8" strokeLinecap="round" />
          </svg>
        </span>
        <span className={styles.heading}>Why this matched</span>
      </div>
      <p className={styles.lead}>{lead}</p>
      {concepts.length > 0 && (
        <ul className={styles.conceptList}>
          {concepts.map((concept) => (
            <li key={concept}>{concept}</li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export default MatchExplanation;
