# SRS.ai — AI-Powered SRS Document Generator

An AI-powered Software Requirements Specification (SRS) document generator built with React, FastAPI, and Groq's Llama 3.1 70B model. Features NLP preprocessing with spaCy, RAG-enhanced context retrieval via ChromaDB, and professional document export.

## Tech Stack

### Frontend
- React 19 (Vite 8)
- Framer Motion (animations)
- React Router (routing)
- Axios (API client)

### Backend
- FastAPI + Uvicorn
- SQLAlchemy + SQLite
- JWT Authentication (python-jose + bcrypt)

### AI / NLP
- Groq API (Llama 3.1 70B)
- spaCy (NLP entity extraction)
- sentence-transformers (embeddings)
- ChromaDB (vector database for RAG)

### Document Export
- python-docx (DOCX)
- WeasyPrint (PDF) with HTML fallback

## Quick Start

### 1. Get a Groq API Key
Visit [https://console.groq.com](https://console.groq.com) and create a free API key.

### 2. Backend Setup
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

Edit `backend/.env` and paste your Groq API key:
```
GROQ_API_KEY=your_actual_key_here
```

Start the backend:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open the App
Navigate to [http://localhost:5173](http://localhost:5173)

## Features
- 🔐 JWT-based authentication (register/login)
- 🧠 AI-powered SRS generation using Llama 3.1 70B
- 📝 NLP entity extraction with spaCy
- 🔍 RAG-enhanced context via ChromaDB + sentence-transformers
- 📊 Quality scoring with animated ring visualization
- 📄 Export to DOCX and PDF
- 📁 Document history and management
- 👤 User profile and account settings
- ✨ Premium dark UI with glassmorphism and micro-animations

## Demo Script
1. Register a new account
2. Navigate to Generator
3. Enter project title and description
4. Click Generate — observe the NLP → RAG → LLM pipeline
5. View tabbed output with quality score
6. Download as DOCX or PDF
7. Browse My Documents
8. Check Account stats
