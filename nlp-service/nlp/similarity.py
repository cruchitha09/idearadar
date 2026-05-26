import re
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Generic technical and app-building words that appear in almost every project
# Removing these forces the model to compare only domain-specific concepts
GENERIC_REMOVALS = [
    # Tech stack / app type words
    r'\bai-powered\b', r'\bai\b', r'\bml\b', r'\bdeep learning\b',
    r'\bmachine learning\b', r'\bneural network\b',
    r'\bplatform\b', r'\bsystem\b', r'\btool\b', r'\bapplication\b',
    r'\bapp\b', r'\bsolution\b', r'\bservice\b', r'\bsoftware\b',
    r'\bsmart\b', r'\bintelligent\b', r'\bweb\b', r'\bonline\b',
    r'\bmobile\b', r'\bdesktop\b', r'\bcloud\b', r'\bportal\b',
    r'\bwebsite\b', r'\binterface\b', r'\bmodule\b', r'\bframework\b',

    # Generic action words every project uses
    r'\ballows\b', r'\benables\b', r'\bprovides\b', r'\bhelps\b',
    r'\bsupports\b', r'\boffers\b', r'\bfacilitates\b', r'\bintegrates\b',
    r'\bmanages\b', r'\bmanage\b', r'\bmanagement\b', r'\bhandles\b',
    r'\bprocesses\b', r'\bprocess\b', r'\bperforms\b', r'\bperform\b',
    r'\bgenerates\b', r'\bgenerate\b', r'\bdisplays\b', r'\bdisplay\b',
    r'\bstores\b', r'\bstore\b', r'\bsends\b', r'\bsend\b',
    r'\breceives\b', r'\breceive\b', r'\bmonitors\b', r'\bmonitor\b',
    r'\btracks\b', r'\btrack\b', r'\btracking\b',
    r'\banalyzes\b', r'\banalyze\b', r'\banalysis\b',
    r'\bdetects\b', r'\bdetect\b', r'\bidentifies\b', r'\bidentify\b',
    r'\bpredicts\b', r'\bpredict\b', r'\brecommends\b', r'\brecommend\b',
    r'\bautomatically\b', r'\bautomatic\b', r'\bautomation\b', r'\bautomates\b',

    # Generic feature words every project has
    r'\bdashboard\b', r'\bnotification\b', r'\bnotifications\b',
    r'\breminder\b', r'\breminders\b', r'\breport\b', r'\breports\b',
    r'\bfeedback\b', r'\bprofile\b', r'\bprofiles\b', r'\bsettings\b',
    r'\bfeature\b', r'\bfeatures\b', r'\bfunctionality\b',
    r'\breal-time\b', r'\brealtime\b', r'\blive\b',
    r'\bsecure\b', r'\bsecurity\b', r'\bauthentication\b',
    r'\bregistration\b', r'\blogin\b', r'\bsignup\b',
    r'\bdatabase\b', r'\bdata\b', r'\binformation\b',
    r'\binterface\b', r'\buser interface\b', r'\bui\b', r'\bux\b',
    r'\bapi\b', r'\bbackend\b', r'\bfrontend\b',
    r'\bmultiple\b', r'\bvarious\b', r'\bdifferent\b', r'\bseveral\b',
    r'\bincluding\b', r'\bincludes\b', r'\binclude\b',
    r'\bbased\b', r'\busing\b', r'\bbuilt\b', r'\bdeveloped\b',
    r'\bdesigned\b', r'\bcreated\b', r'\bimplemented\b',
    r'\bsimple\b', r'\beasy\b', r'\bfast\b', r'\befficient\b',
    r'\beffective\b', r'\baccurate\b', r'\badvanced\b',

    # Generic user words
    r'\busers\b', r'\buser\b', r'\badmin\b', r'\badministrator\b',
    r'\bclient\b', r'\bclients\b', r'\bcustomer\b', r'\bcustomers\b',
    r'\bpeople\b', r'\bindividual\b', r'\bindividuals\b',
    r'\bperson\b', r'\banyone\b', r'\beveryone\b',
]

STOPWORDS = {
    'that', 'this', 'with', 'from', 'have', 'will', 'your', 'their', 'about', 'into',
    'also', 'such', 'than', 'then', 'them', 'they', 'what', 'when', 'where', 'which',
    'while', 'would', 'could', 'should', 'being', 'been', 'were', 'was', 'are', 'for',
    'and', 'the', 'but', 'not', 'you', 'all', 'any', 'can', 'had', 'her', 'his', 'how',
    'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'did', 'get', 'has',
    'him', 'let', 'put', 'say', 'she', 'too', 'real', 'time', 'make', 'made', 'like',
    'just', 'over', 'other', 'some', 'more', 'most', 'only', 'same', 'both', 'each',
    'much', 'many', 'well', 'back', 'even', 'still', 'through', 'after', 'before',
    'between', 'under', 'again', 'once', 'here', 'there', 'these', 'those', 'very',
    'own', 'does', 'per', 'via', 'etc', 'thus', 'hence', 'thereby',
}


class SimilarityService:
    def __init__(self, model_name='all-MiniLM-L6-v2'):
        self.model = SentenceTransformer(model_name)

    def _clean_text(self, text):
        if not isinstance(text, str):
            return ''

        normalized = text.lower()

        for pattern in GENERIC_REMOVALS:
            normalized = re.sub(pattern, ' ', normalized)

        normalized = re.sub(r'[^a-z0-9\s]', ' ', normalized)
        normalized = re.sub(r'\s+', ' ', normalized).strip()

        return normalized

    def _prepare_candidate(self, candidate):
        if isinstance(candidate, str):
            candidate_id = None
            raw_text = candidate
            label = candidate
        elif isinstance(candidate, dict):
            candidate_id = candidate.get('id')
            title = candidate.get('title', '') or ''
            description = candidate.get('description', '') or ''
            raw_text = candidate.get('text') or f"{title}. {description}".strip()
            label = candidate.get('project') or title or raw_text
        else:
            raise ValueError('Invalid candidate format')

        return {
            'candidate': label,
            'text': self._clean_text(raw_text),
            'raw_text': raw_text,
            'id': candidate_id,
        }

    def _add_concept(self, concepts, seen, label):
        if not isinstance(label, str):
            return
        normalized = label.strip().lower()
        if len(normalized) < 4 or normalized in seen:
            return
        if normalized in STOPWORDS:
            return
        seen.add(normalized)
        concepts.append(label.strip())

    def _extract_matching_concepts(self, input_raw, candidate_raw):
        input_clean = self._clean_text(input_raw)
        candidate_clean = self._clean_text(candidate_raw)
        concepts = []
        seen = set()

        input_tokens = set(input_clean.split()) - STOPWORDS
        candidate_tokens = set(candidate_clean.split()) - STOPWORDS

        token_overlap = sorted(
            input_tokens & candidate_tokens,
            key=lambda token: (-len(token), token),
        )

        for token in token_overlap:
            if len(token) >= 4:
                self._add_concept(concepts, seen, token)
            if len(concepts) >= 6:
                break

        return concepts

    def _build_match_explanation(self, matching_concepts):
        if not matching_concepts:
            return 'Matched based on semantic similarity between project descriptions.'
        return 'Matched because both projects involve:'

    def compare(self, text, candidates, input_category=None, top_n=5):
        cleaned_input = self._clean_text(text)
        candidate_items = [self._prepare_candidate(item) for item in candidates]
        score_texts = [cleaned_input] + [item['text'] for item in candidate_items]

        embeddings = self.model.encode(
            score_texts,
            convert_to_numpy=True,
            normalize_embeddings=True
        )
        source_embedding = embeddings[0].reshape(1, -1)
        target_embeddings = embeddings[1:]
        raw_scores = cosine_similarity(source_embedding, target_embeddings)[0]

        scored_candidates = []

        for index, candidate in enumerate(candidate_items):
            semantic_score = float(raw_scores[index])

            if semantic_score >= 0.40:
                matching_concepts = self._extract_matching_concepts(
                    text, candidate['raw_text']
                )
                scored_candidates.append({
                    'candidate_id': candidate['id'],
                    'candidate': candidate['candidate'],
                    'score': semantic_score,
                    'similarity': float(round(semantic_score * 100, 2)),
                    'rank': index + 1,
                    'matching_concepts': matching_concepts,
                    'match_explanation': self._build_match_explanation(matching_concepts),
                })

        top_matches = sorted(
            scored_candidates,
            key=lambda item: item['score'],
            reverse=True
        )[:top_n]

        return {
            'model': 'all-MiniLM-L6-v2',
            'input': text,
            'top_matches': top_matches,
            'total_candidates': len(candidate_items),
        }