# TalentLens — AI Resume Screening System

An intelligent resume screening system that parses resumes, extracts skills,
compares against job descriptions using TF-IDF similarity, and ranks candidates.

---

## Project Structure

```
resume-screener/
├── backend/
│   ├── app.py          ← Flask server + API routes
│   ├── extractor.py    ← PDF/DOCX/TXT text extraction
│   ├── scorer.py       ← NLP scoring engine (TF-IDF + skill matching)
│   ├── database.py     ← SQLite persistence layer
│   ├── requirements.txt
│   └── data/           ← SQLite DB stored here
│
├── frontend/
│   ├── index.html      ← Main dashboard
│   ├── css/style.css
│   └── js/main.js
│
└── README.md
```

---

## Setup & Run

### 1. Backend (Python/Flask)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate       # Mac/Linux
venv\Scripts\activate          # Windows

# Install dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
```

Server runs at: http://localhost:5000

### 2. Frontend

Open `frontend/index.html` directly in your browser.  
*(No build step required — pure HTML/CSS/JS)*

> **Note:** If you get CORS issues, make sure Flask is running before opening the frontend.

---

## How It Works

### Scoring Algorithm

Each resume receives a score out of 100 based on three weighted components:

| Component       | Weight | Method                        |
|----------------|--------|-------------------------------|
| Skill Match     | 45%    | Keyword matching against JD   |
| TF-IDF Similarity | 40%  | Cosine similarity (sklearn)   |
| Experience      | 15%    | Years extracted via regex     |

### Skill Extraction

The system maintains a bank of 60+ technical and soft skills. It scans both the
resume and job description for these keywords, then computes the intersection
(matched skills) and difference (missing skills).

### Text Extraction

- **PDF**: Uses PyPDF2 to extract text page by page
- **DOCX**: Uses python-docx to extract paragraphs
- **TXT**: Plain file read

---

## API Endpoints

| Method | Route           | Description                        |
|--------|----------------|------------------------------------|
| POST   | /api/screen    | Upload resumes + JD, get rankings  |
| GET    | /api/candidates | Retrieve saved candidates from DB |
| GET    | /api/health    | Server health check                |

### POST /api/screen

**Form Data:**
- `job_description` (string) — the job description text
- `resumes` (files) — one or more PDF/DOCX/TXT files

**Response:**
```json
{
  "total": 3,
  "candidates": [
    {
      "rank": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "education": "Master's",
      "experience_years": 4.0,
      "matched_skills": ["python", "flask", "scikit-learn"],
      "missing_skills": ["docker"],
      "skill_score": 75.0,
      "tfidf_score": 62.3,
      "score": 68.4
    }
  ]
}
```

---

## Future Scope

- [ ] Deep learning models (BERT embeddings) for better semantic matching
- [ ] Named Entity Recognition (NER) for more accurate info extraction
- [ ] Integration with LinkedIn / job portal APIs
- [ ] Bias detection and fairness metrics
- [ ] Export to CSV/PDF report
- [ ] Real-time analysis as resume is uploaded