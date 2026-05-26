# IdeaRadar

IdeaRadar is an idea discovery platform that lets users submit project concepts and detects semantically similar ideas using NLP.

## Project overview

Users can submit project ideas, compare new submissions against stored ideas, and view the top matching projects with similarity scores.
The system combines a React frontend, Express backend, MySQL storage, and a Flask NLP service using `sentence-transformers`.

## Architecture

- `frontend/` — React + Vite UI with reusable components and dark/light mode
- `backend/` — Node.js + Express REST API with MySQL persistence and middleware
- `nlp-service/` — Python Flask API using `all-MiniLM-L6-v2` for semantic similarity
- `sql/` — MySQL schema, sample dataset, and query examples

## Tech stack

- Frontend: React, Vite, Axios, CSS Modules
- Backend: Node.js, Express, MySQL2, dotenv
- `nlp-service/` — Python, Flask, sentence-transformers, scikit-learn
- Database: MySQL

## Folder structure

```
idearadar/
├── backend/
│   ├── package.json
│   ├── app.js
│   ├── routes/ideas.js
│   ├── controllers/ideaController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── requestLogger.js
│   ├── db/index.js
│   ├── models/ideaModel.js
│   ├── config/db.config.js
│   └── .env.example
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.module.css
│       ├── index.css
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── LoadingSpinner.jsx
│       │   └── SimilarityCard.jsx
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── IdeaSubmission.jsx
│       │   └── Results.jsx
│       └── services/api.js
├── nlp-service/
│   ├── requirements.txt
│   ├── app.py
│   ├── sample_data.py
│   └── nlp/similarity.py
├── sql/
│   ├── schema.sql
│   └── sample_queries.sql
├── docs/
│   └── screenshot-dashboard.svg
├── .env
└── README.md
```

## API flow

1. Frontend sends a new idea to backend via `POST /api/ideas`
2. Backend saves idea to MySQL
3. Frontend sends texts to `POST /api/ideas/similar`
4. Backend forwards text and candidates to Flask NLP service
5. NLP service computes embeddings and cosine similarity
6. Backend returns top 5 similar ideas with percentage scores

## Backend routes

- `GET /api/ideas` — fetch all ideas
- `GET /api/ideas/:id` — fetch one idea
- `POST /api/ideas` — create idea
- `PUT /api/ideas/:id` — update idea
- `DELETE /api/ideas/:id` — delete idea
- `POST /api/ideas/similar` — discover similar ideas

## NLP service routes

- `POST /api/v1/similarity` — semantic similarity endpoint
- `GET /api/v1/sample-data` — sample test ideas
- `GET /health` — health check

## Setup

1. Install MySQL locally and create a database named `idearadar`.
2. Run `sql/schema.sql` to create the schema and insert sample ideas.
3. Create environment files:
   - copy `.env.example` in `backend/` to `backend/.env`
   - copy `.env.example` in `frontend/` to `frontend/.env`
4. Start the NLP service:
   - `cd nlp-service`
   - `python -m venv venv`
   - `venv\Scripts\activate`
   - `pip install -r requirements.txt`
   - `python app.py`
5. Start backend:
   - `cd backend`
   - `npm install`
   - `npm run dev`
6. Start frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

## Environment variables

Use `FLASK_API_URL` to point the backend to the NLP service.

Example values:

- `PORT=4000`
- `DB_HOST=localhost`
- `DB_USER=root`
- `DB_PASSWORD=`
- `DB_NAME=idearadar`
- `DB_PORT=3306`
- `FLASK_API_URL=http://localhost:5002/api/v1/similarity`


## Screenshots

### Home Page
![Home Page](docs/Home_page.png)

### Submit Idea Page
![Submit Idea](docs/Submit_idea_page.png)

### Check Similarity Results
![Similarity Results](docs/Check_Similarity1.png)

### Originality Detection
![Originality Detection](docs/Check_Similarity2.png)

### About Page
![About Page](docs/About_page.png)

### Login and Register
![Login Register](docs/Login_and_register.png)

## Notes

- The project now includes reusable frontend components under `frontend/src/components/`
- Backend middleware lives under `backend/middleware/`
- Actual `.env` is present for environment awareness and local configuration
