from flask import Flask, request, jsonify
from nlp.similarity import SimilarityService

app = Flask(__name__)
service = SimilarityService()

@app.route('/api/v1/similarity', methods=['POST'])
def similarity():
    payload = request.get_json(silent=True) or {}
    text = payload.get('input_text') or payload.get('text')
    candidates = payload.get('existing_projects') or payload.get('candidates')
    input_category = payload.get('input_category') or payload.get('category')

    if not isinstance(text, str) or not text.strip():
        return jsonify({'error': 'Invalid payload. "input_text" must be a non-empty string.'}), 400

    if not isinstance(candidates, list) or not candidates:
        return jsonify({'error': 'Invalid payload. "existing_projects" must be a non-empty list.'}), 400

    parsed_candidates = []
    for item in candidates:
        if isinstance(item, str):
            parsed_candidates.append(item)
        elif isinstance(item, dict):
            parsed_candidates.append(item)
        else:
            return jsonify({'error': 'Invalid payload. existing_projects items must be strings or objects.'}), 400

    similarity_result = service.compare(text.strip(), parsed_candidates, input_category=input_category)
    top_matches = similarity_result.get('top_matches', [])

    response = [
        {
            'candidate_id': item.get('candidate_id'),
            'project': item['candidate'],
            'similarity': float(round(item['score'] * 100, 2)) if item.get('score') is not None else float(round(item.get('similarity', 0), 2)),
            'matching_concepts': item.get('matching_concepts') or [],
            'match_explanation': item.get('match_explanation') or '',
        }
        for item in top_matches
    ]

    return jsonify(response)

@app.route('/api/v1/sample-data', methods=['GET'])
def sample_data():
    sample_ideas = [
        {
            'id': 1,
            'title': 'AI health coach',
            'description': 'A personalized wellness assistant that suggests nutrition plans, workout routines, and mental health guidance.',
            'category': 'Healthcare',
        },
        {
            'id': 2,
            'title': 'Remote collaboration whiteboard',
            'description': 'A virtual workspace that helps distributed teams plan projects, share notes, and manage tasks in real time.',
            'category': 'Productivity',
        },
        {
            'id': 3,
            'title': 'Sustainable fashion marketplace',
            'description': 'An e-commerce platform for eco-conscious brands that connects buyers with transparent product sourcing and checkout tools.',
            'category': 'E-commerce',
        },
        {
            'id': 4,
            'title': 'Community skill swap app',
            'description': 'An education platform that matches learners and teachers for local training, workshops, and mentorship sessions.',
            'category': 'Education',
        },
        {
            'id': 5,
            'title': 'Resume screening system',
            'description': 'An HR automation tool that parses resumes, scores applicants against role requirements, and flags top talent.',
            'category': 'HR',
        },
    ]
    return jsonify({'sample_ideas': sample_ideas})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'nlp-service'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
