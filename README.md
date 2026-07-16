# AI Resume Parser

An AI-powered ATS (Applicant Tracking System) Resume Parser. This application extracts raw text from multiple resume formats (PDF, DOCX, DOC, TXT) and parses them into a standardized, structured JSON schema using OpenAI's Structured Outputs (GPT-4o-mini).

It features a modern, interactive dashboard with light/dark theme support, live processing pipeline stages, and a collapsible, syntax-highlighted JSON viewer.

---

## Features

- **Multi-Format Extraction**: Extracted text from PDF (`pdf-parse`), DOCX (`mammoth`), DOC (`word-extractor`), and plain TXT files.
- **AI-Powered Parsing**: Binds raw text and formats it matching a strict Zod schema using OpenAI's Structured Outputs.
- **Robust Pipeline Loader**: Shows real-time simulated progress states (`Text Extraction` ➜ `AI Parsing` ➜ `Schema Validation` ➜ `Done`).
- **Profile Explorer Dashboard**:
  - Interactive profile gauge showing calculated total years of experience.
  - Tabbed explorer detailing Candidate Summary, Timeline Work Experience, Academic History, Key Projects, and distinct categorized Skills tag grids.
- **Interactive JSON Playground**: High-fidelity, custom-rendered syntax highlighter supporting nested node collapsing/expanding, direct copy, and file downloads.
- **LocalStorage History cache**: Caches recently parsed records to allow loading past profile structures instantly.
- **Proxy Support**: Option to bypass SSL/TLS certificate verification when running behind secure corporate firewalls or custom certificate authority proxies.

---

## Tech Stack

### Backend
- **Node.js & Express** (with TypeScript)
- **Multer** (in-memory file upload middleware, capped at 20MB)
- **OpenAI SDK** (`gpt-4o-mini` with structured JSON output formatting)
- **Zod** (schema definition & validation)
- **helmet**, **compression**, and **express-rate-limit** (security and optimization)

### Frontend
- **React & TypeScript** (built with Vite)
- **Tailwind CSS v4** (CSS-first engine)
- **Lucide Icons** & **React Dropzone**

---

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- npm (v10+ recommended)
- An OpenAI API Key

### Installation

1. Clone the repository and install all dependencies for both backend and frontend from the root directory:
   ```bash
   npm run install-all
   ```

2. Create a `.env` file in the `backend/` directory:
   ```bash
   cp backend/.env.example backend/.env
   ```

3. Open `backend/.env` and configure your credentials:
   ```env
   PORT=5001
   OPENAI_API_KEY=your_openai_api_key_here
   
   # Set to true if you are behind a secure corporate proxy that decrypts SSL traffic
   BYPASS_SSL_VERIFICATION=true
   ```

---

## Running the Application

### Dev Mode (Concurrent Frontend & Backend)
Start both the React dev server (port 5173) and the Express backend (port 5001) concurrently with a single command from the root folder:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Verify Integration (CLI Test Script)
You can run a local test script to feed a mock resume straight to the OpenAI parsing service and output the resulting JSON to verify the connection:
```bash
npm run test:local
```

---

## API Reference

### POST `/api/parser/resume`

Receives a resume file via multipart form data, parses it, and returns the structured profile.

- **Request Headers**: `Content-Type: multipart/form-data`
- **Request Body**: `file=<file_binary>` (Supports `.pdf`, `.docx`, `.doc`, `.txt` up to 20MB)

#### Success Response (Status Code: `200 OK`)
```json
{
  "success": true,
  "data": {
    "personal": {
      "fullName": "Jane Doe",
      "email": "jane.doe@example.com",
      "phone": "555-123-4567",
      "location": "San Francisco, CA",
      "linkedin": "linkedin.com/in/janedoe",
      "github": "github.com/janedoe",
      "portfolio": "janedoe.dev"
    },
    "summary": "Full Stack developer with 3+ years of experience...",
    "experience": [
      {
        "company": "Acme Corp",
        "title": "Software Engineer",
        "startDate": "2023-01",
        "endDate": null,
        "currentlyWorking": true,
        "durationMonths": 18,
        "responsibilities": ["Developed scalable microservices...", "Optimized redis queries..."]
      }
    ],
    "education": [],
    "skills": {
      "technical": ["TypeScript", "Node.js"],
      "frameworks": ["React", "Express"],
      "tools": ["Git", "Docker"],
      "soft": ["Teamwork"],
      "languages": ["English"]
    },
    "certifications": [],
    "projects": [],
    "totalExperienceYears": 3
  }
}
```

#### Error Response Examples
- **File size limit exceeded** (Status Code: `400 Bad Request`):
  ```json
  { "success": false, "message": "File too large (Max 20MB limit)" }
  ```
- **No readable text found** (Status Code: `422 Unprocessable Entity`):
  ```json
  { "success": false, "message": "TXT contains no readable text" }
  ```
- **Schema validation failed** (Status Code: `500 Internal Server Error`):
  ```json
  { "success": false, "message": "Schema validation failed" }
  ```
