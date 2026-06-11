# ⚡ NewsFetch

An AI-powered news aggregator pipeline that fetches, processes, enriches, and serves news articles through a modern web interface.

## What it does

NewsFetch is a full-stack data engineering project that:
- Fetches live news articles from NewsAPI
- Cleans and normalizes the raw data
- Stores articles in a PostgreSQL database
- Enriches each article with AI-generated summaries and topic tags using Groq (LLaMA)
- Serves the enriched data through a FastAPI REST backend
- Displays everything in a clean, responsive React frontend

## Tech Stack

| Layer | Technology |
|---|---|
| Data ingestion | Python, NewsAPI |
| Data pipeline | psycopg2, custom ETL |
| Database | PostgreSQL |
| AI enrichment | Groq API (LLaMA) |
| Backend | FastAPI, uvicorn |
| Frontend | React, Vite, Tailwind CSS |

## Project Structure
news-pipeline/
├── fetch.py          # Fetches raw articles from NewsAPI
├── transform.py      # Cleans and normalizes raw data
├── load.py           # Inserts cleaned articles into PostgreSQL
├── enrich.py         # AI enrichment via Groq API
├── database.py       # PostgreSQL connection manager
├── main.py           # FastAPI backend
├── config.py         # API keys (not committed)
├── requirements.txt
└── frontend/         # React + Vite + Tailwind frontend

## Getting Started

### Prerequisites

- Python 3.10+
- PostgreSQL
- Node.js 18+
- NewsAPI key — [newsapi.org](https://newsapi.org)
- Groq API key — [console.groq.com](https://console.groq.com)

### 1. Clone the repo

```bash
git clone https://github.com/unmuktgupta/newsfetch.git
cd newsfetch
```

### 2. Set up Python environment

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure API keys

Create a `config.py` file in the root directory:

```python
NEWS_API_KEY = "your_newsapi_key"
GROQ_API_KEY = "your_groq_key"
```

### 4. Set up PostgreSQL

```bash
sudo service postgresql start
sudo -u postgres psql
```

```sql
CREATE DATABASE newsdb;
CREATE USER newsuser WITH PASSWORD 'newspass';
GRANT ALL PRIVILEGES ON DATABASE newsdb TO newsuser;
GRANT ALL ON SCHEMA public TO newsuser;
\q
```

### 5. Run the pipeline

```bash
# Create the table
python3 database.py

# Fetch, transform and load articles
python3 fetch.py

# Enrich with AI summaries and tags
python3 enrich.py
```

### 6. Start the backend

```bash
uvicorn main:app --reload
```

API will be running at `http://localhost:8000`

Interactive API docs at `http://localhost:8000/docs`

### 7. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will be running at `http://localhost:5174`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| GET | `/news` | Get articles (supports `tag`, `source`, `search`, `limit` params) |
| GET | `/news/sources` | Get all distinct sources |
| GET | `/news/tags` | Get all distinct tags |

## Pipeline Flow
NewsAPI → fetch.py → transform.py → load.py → PostgreSQL
↓
enrich.py → Groq API
↓
summaries + tags → PostgreSQL
↓
FastAPI → React Frontend

## What I Learned

- Building an end-to-end ETL data pipeline from scratch
- Connecting Python to PostgreSQL with psycopg2
- Working with REST APIs and JSON data
- Prompt engineering for structured LLM output
- Building a REST API with FastAPI
- Integrating a React frontend with a Python backend
- Git hygiene and secret management

## Author

[Unmukt Gupta](https://github.com/unmuktgupta)