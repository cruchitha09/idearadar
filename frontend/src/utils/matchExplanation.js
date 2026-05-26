const DOMAIN_KEYWORDS = [
  'resume', 'recruitment', 'hiring', 'candidate', 'talent', 'screening', 'interview',
  'health', 'wellness', 'medical', 'patient', 'fitness', 'nutrition', 'mental health',
  'marketplace', 'shopping', 'checkout', 'e commerce', 'ecommerce',
  'learning', 'course', 'tutor', 'student', 'training', 'education',
  'collaboration', 'workflow', 'whiteboard', 'productivity', 'remote work',
  'finance', 'banking', 'budget', 'payment', 'investment',
];

const STOPWORDS = new Set([
  'that', 'this', 'with', 'from', 'have', 'will', 'your', 'their', 'about', 'into',
  'using', 'helps', 'based', 'also', 'such', 'than', 'then', 'them', 'they', 'what',
  'when', 'where', 'which', 'while', 'would', 'could', 'should', 'being', 'been',
  'were', 'was', 'are', 'for', 'and', 'the', 'but', 'not', 'you', 'all', 'any',
  'can', 'had', 'how', 'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way',
  'who', 'did', 'get', 'has', 'him', 'let', 'put', 'say', 'she', 'too', 'use',
  'real', 'time', 'make', 'made', 'like', 'just', 'over', 'other', 'some', 'more',
]);

function normalizeText(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Client-side fallback when NLP service does not return concepts. */
export function inferMatchingConcepts(inputText, candidateText, inputCategory, candidateCategory) {
  const inputClean = normalizeText(inputText);
  const candidateClean = normalizeText(candidateText);
  const concepts = [];
  const seen = new Set();

  const add = (label) => {
    const key = label.toLowerCase();
    if (!label || seen.has(key) || key.length < 3) return;
    seen.add(key);
    concepts.push(label);
  };

  DOMAIN_KEYWORDS.forEach((keyword) => {
    if (inputClean.includes(keyword) && candidateClean.includes(keyword)) {
      add(keyword);
    }
  });

  const ic = (inputCategory || '').trim().toLowerCase();
  const cc = (candidateCategory || '').trim().toLowerCase();
  if (ic && cc && (ic === cc || ic.includes(cc) || cc.includes(ic))) {
    add(candidateCategory.trim());
  }

  const inputTokens = new Set(inputClean.split(' ').filter((t) => t && !STOPWORDS.has(t)));
  const candidateTokens = new Set(candidateClean.split(' ').filter((t) => t && !STOPWORDS.has(t)));

  [...inputTokens]
    .filter((token) => candidateTokens.has(token) && token.length >= 4)
    .sort((a, b) => b.length - a.length)
    .slice(0, 5)
    .forEach((token) => add(token));

  return concepts.slice(0, 6);
}

export function resolveMatchExplanation({
  matchingConcepts,
  matchExplanation,
  inputText,
  candidateText,
  inputCategory,
  candidateCategory,
}) {
  const concepts =
    Array.isArray(matchingConcepts) && matchingConcepts.length > 0
      ? matchingConcepts
      : inferMatchingConcepts(inputText, candidateText, inputCategory, candidateCategory);

  const lead =
    matchExplanation ||
    (concepts.length > 0
      ? 'Matched because both projects involve:'
      : 'Matched based on semantic similarity between project descriptions.');

  return { concepts, lead };
}
