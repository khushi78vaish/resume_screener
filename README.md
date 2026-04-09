# AI-Based Resume Screening and Candidate Ranking System

## Overview

The AI-Based Resume Screening and Candidate Ranking System is a web application that automates the process of screening resumes for a given job role. It uses Natural Language Processing (NLP) and Machine Learning (ML) techniques to extract skills and relevant information from resumes, compare them with job requirements, and rank candidates based on their suitability.

This project helps reduce manual effort in recruitment and provides faster, more accurate candidate shortlisting.

---

## Features

* Upload resumes in PDF/DOC format
* Extract text and candidate details
* Detect relevant technical and soft skills
* Compare resumes with job descriptions
* Generate candidate match scores
* Rank multiple candidates
* Interactive dashboard for results

---

## Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Python (Flask)

### Machine Learning / NLP

* scikit-learn
* NLTK / spaCy
* TF-IDF Vectorizer

### Resume Parsing

* PyPDF2
* python-docx

### Database (Optional)

* SQLite

---

## Project Structure

```bash
resume-screening-system/
│
├── static/                  # CSS, JS, images
├── templates/               # HTML pages
│   ├── index.html
│   ├── result.html
│
├── uploads/                 # Uploaded resumes
├── app.py                   # Flask main application
├── resume_parser.py         # Resume text extraction
├── skill_extractor.py       # Skill detection logic
├── scorer.py                # Resume scoring logic
├── requirements.txt         # Python dependencies
├── database.db              # SQLite database (optional)
└── README.md
```

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repo-link>
cd resume-screening-system
```

### 2. Create Virtual Environment

```bash
python -m venv venv
```

### 3. Activate Virtual Environment

#### Windows:

```bash
venv\Scripts\activate
```

#### Mac/Linux:

```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

### 6. Open in Browser

```bash
http://127.0.0.1:5000/
```

---

## How It Works

1. User uploads a resume.
2. System extracts text from the file.
3. Skills and keywords are identified.
4. Resume is compared with the job description.
5. Matching score is calculated.
6. Results are displayed on dashboard.

---

## Sample Use Case

* HR uploads resumes for a Data Analyst role.
* System checks for skills like Python, SQL, Excel, Power BI.
* Candidates are scored and ranked automatically.

---

## Future Enhancements

* Support for LinkedIn profile import
* Deep learning-based skill extraction
* Email alerts for shortlisted candidates
* Bias detection and fairness improvements
* Cloud deployment

---

## Contributors

* Khushi Vaish

---

## License

This project is for educational and academic purposes.
