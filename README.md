# AUra AI

Conversational banking search assistant for AU Small Finance Bank's AUreka hackathon.

## Stack

- React 19, Vite, Tailwind CSS, Lucide React
- FastAPI
- ChromaDB-ready RAG architecture
- Sentence Transformers and LangChain-ready ingestion pipeline
- PostgreSQL-compatible data model direction
- PDF and website URL ingestion endpoints

## Run

1. Install frontend dependencies:

   npm install

2. Install backend dependencies:

   python -m pip install -r backend/requirements.txt

3. Start FastAPI:

   npm run backend

4. Start Vite:

   npm run dev

Open the Vite URL shown in the terminal.

## API

- `GET /api/health`
- `POST /api/chat`
- `POST /api/ingest/pdf`
- `POST /api/ingest/url`
- `GET /api/admin/analytics`

The included backend provides an operational demo retrieval layer. For production, connect the retrieval paths to approved documents stored in ChromaDB, Sentence Transformers embeddings, LangChain orchestration, authenticated PostgreSQL conversations, and a controlled LLM provider.
