# TBENZAID Contribution to ft_transcendence

This readme file summarizes the parts of Kharita I worked on: the AI chatbot backend (RAG system and LLM interface) and its chat frontend. The backend is built with FastAPI and Python, the frontend with Next.js and TypeScript.

## tbenzaid-chatbot (backend)

The service that powers Kharita's AI. It lets users ask questions about education and careers in Morocco and returns relevant, streamed answers based on a dataset of career paths and user profiles. It uses ChromaDB as the vector store and any OpenAI-compatible LLM API for generation.

**Tech stack:** FastAPI, Python, ChromaDB, SentenceTransformers (`all-MiniLM-L6-v2`), pdfplumber, SlowAPI

**Access control:** Requests are restricted by CORS to the Kharita frontend origin (`FRONTEND_URL`) and protected by rate limiting.

### Major module: Complete RAG system

- Ingesting PDFs (user profile + career path) with `pdfplumber`, splitting them into profile and path sections, chunking the path text (400 characters, 50 overlap), and storing everything as embeddings in ChromaDB.
- Retrieving the user's own profile by ID, the user's own path chunks, or the most similar career paths from the whole dataset (semantic search).
- Classifying each question with an LLM into one category (`MY_PATH`, `CAREER_PATH`, `PERSONNEL`, `GENERAL`, `SMALL_TALK`, `OUT_OF_DOMAIN`) so the right context is retrieved for each question.
- Building context-aware prompts with strict grounding rules: the LLM must answer only from the retrieved context and must not invent schools, cities, diplomas, or durations.
- Keeping per-user conversation history (sessions) so follow-up questions work, with a reset endpoint.
- Refusing questions outside the Moroccan education and career domain.

### Major module: Complete LLM system interface

- Generating text answers from user input with a system prompt tailored to Moroccan orientation (ENSA, ENCG, CPGE, EST, etc.).
- Streaming responses token by token (the LLM's streamed output is forwarded to the client as a `StreamingResponse`).
- Multilingual answers (English, French, Arabic) based on the language selected in the application.
- Error handling: LLM failures, timeouts, and missing configuration return a controlled `LLM_ERROR` signal instead of crashing the request. Questions that are too long (over 2000 characters) are rejected with a localized message.
- Rate limiting: 10 requests per minute per client on the chat endpoint.

### Endpoints

| Method | Route             | Description                                                 |
| ------ | ----------------- | ----------------------------------------------------------- |
| POST   | `/chat`           | Sends a question and streams back the answer (rate limited) |
| DELETE | `/chat/{user_id}` | Resets a user's conversation session                        |
| POST   | `/read`           | Reads all PDFs and indexes them into the vector store       |

## tbenzaid-chatbot (frontend)

The chat page of Kharita (`page.tsx`) and the API client (`api.ts`) that talk to the chatbot backend.

**Tech stack:** Next.js, TypeScript, Tailwind CSS

### Responsibilities

- Chat interface with suggested questions, a typing indicator, and a reset button.
- Consuming the streamed response chunk by chunk and displaying it live in the conversation.
- Identifying users: authenticated users via their profile ID, guests via a generated UUID stored locally.
- Multilingual support and RTL layout for Arabic.
- Responsive layout for desktop and mobile.
