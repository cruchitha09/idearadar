"""Sample test data for the IdeaRadar NLP similarity service."""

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

sample_request = {
    'text': 'An app that helps users create healthy routines and wellness plans.',
    'candidates': [idea['description'] for idea in sample_ideas],
}

if __name__ == '__main__':
    import json

    print('Sample similarity request payload:')
    print(json.dumps(sample_request, indent=2))
