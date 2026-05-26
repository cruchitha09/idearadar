import SimilarityCard from './SimilarityCard';
import MatchExplanation from './MatchExplanation';
import { toSimilarityPercent, isMeaningfulSimilarity } from '../utils/similarity';

function SimilarityResultItem({
  match,
  index,
  inputText = '',
  inputCategory,
  collapsed = false,
  onToggle,
}) {
  const idea = match.idea || {};
  const candidateText = [idea.project_title || idea.title, idea.description].filter(Boolean).join('. ');
  const percent = toSimilarityPercent(match.similarity, match.score);

  if (!isMeaningfulSimilarity(percent)) {
    return null;
  }

  return (
    <div>
      <SimilarityCard
        idea={idea}
        similarity={match.similarity}
        score={match.score}
        index={index}
        collapsed={collapsed}
        onToggle={onToggle}
        connectedBelow={!collapsed}
      />
      {!collapsed && (
        <MatchExplanation
          matchingConcepts={match.matchingConcepts}
          matchExplanation={match.matchExplanation}
          inputText={inputText}
          candidateText={candidateText}
          inputCategory={inputCategory}
          candidateCategory={idea.category}
        />
      )}
    </div>
  );
}

export default SimilarityResultItem;
