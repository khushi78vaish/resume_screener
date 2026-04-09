# AI-Based Resume Screening and Candidate Ranking System

## Overview

This project is a full-stack web application that automates resume screening for a given job role. It extracts text from resumes, identifies relevant skills, compares them with job requirements, and generates a score to rank candidates.

---

## Project Structure

```bash
resume-screener/
│
├── backend/
│   ├── app.py              # Main Flask application
│   ├── scorer.py           # Resume scoring logic
│   ├── extractor.py        # Resume text & skill extraction
│   ├── database.py         # Database operations
│   ├── requirements.txt    # Dependencies
│
├── data/
│   └── candidates.db       # SQLite database
│
├── uploads/                # Uploaded resumes
│
├── frontend/
│   ├── index.html          # Main UI page
│   ├── css/
│   │   └── style.css       # Styling
│   ├── js/
│   │   └── main.js         # Frontend logic
│
└── README.md
```

---

## Features

* Upload resumes (PDF/DOC)
* Extract text and skills
* Match resumes with job roles
* Score candidates
* Store candidate data in database
* Simple and interactive UI

---

## Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Python (Flask)

### ML / NLP

* scikit-learn
* TF-IDF
* NLTK / spaCy (optional)

### Database

* SQLite

---

## Installation & Setup

### 1. Clone Repository

```bash
git clone <your-repo-link>
cd resume-screener
```

### 2. Setup Virtual Environment

```bash
python -m venv venv
```

### 3. Activate Environment

**Windows:**

```bash
venv\Scripts\activate
```

**Mac/Linux:**

```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r backend/requirements.txt
```

### 5. Run Backend Server

```bash
cd backend
python app.py
```

### 6. Open Frontend

Open `frontend/index.html` in browser

---

## How It Works

1. User uploads a resume via frontend.
2. Backend receives file and stores it in `uploads/`.
3. Text is extracted using extractor module.
4. Skills are identified using keyword matching.
5. Resume is compared with job role.
6. Score is generated using scoring logic.
7. Data is stored in SQLite database.
8. Results are displayed to the user.

---

## Example Workflow

* Upload resume for "Data Analyst" role
* System checks for skills like Python, SQL, Excel
* Generates score (e.g., 7/10)
* Displays matched skills

---

## Future Improvements

* Add React frontend
* Resume ranking dashboard
* Upload multiple resumes
* Graphical analytics (charts)
* Deploy on cloud (AWS / GCP)

---

## Author

**Khushi Vaish**

---

## License

This project is for academic purposes only.
