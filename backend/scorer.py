import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SKILL_KEYWORDS = {
    "python", "java", "javascript", "typescript", "c++", "c#", "ruby", "go",
    "rust", "kotlin", "swift", "r", "matlab", "scala", "php", "bash",
    "html", "css", "react", "angular", "vue", "node.js", "nodejs", "django",
    "flask", "fastapi", "spring", "express", "next.js", "nuxt",
    "machine learning", "deep learning", "nlp", "natural language processing",
    "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
    "data analysis", "data science", "computer vision", "neural network",
    "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "jenkins",
    "terraform", "linux", "git", "github", "gitlab",
    "sql", "mysql", "postgresql", "mongodb", "sqlite", "redis", "oracle",
    "nosql", "elasticsearch",
    "agile", "scrum", "rest api", "graphql", "microservices", "spark",
    "hadoop", "tableau", "power bi", "excel", "communication", "leadership",
    "project management", "problem solving", "teamwork"
}

EDUCATION_KEYWORDS = {
    "phd": "PhD", "ph.d": "PhD", "doctorate": "PhD",
    "master": "Masters", "m.tech": "Masters", "m.sc": "Masters", "mba": "MBA",
    "bachelor": "Bachelors", "b.tech": "Bachelors", "b.sc": "Bachelors",
    "b.e": "Bachelors", "undergraduate": "Bachelors",
    "diploma": "Diploma", "high school": "High School",
}

EMAIL_PATTERN = re.compile(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+")


def extract_email(text):
    match = EMAIL_PATTERN.search(text)
    return match.group(0) if match else "Not found"


def extract_education(text):
    lower = text.lower()
    for keyword, label in EDUCATION_KEYWORDS.items():
        if keyword in lower:
            return label
    return "Not specified"


def extract_experience_years(text):
    patterns = [
        r"(\d+)\+?\s*years? of experience",
        r"(\d+)\+?\s*years? experience",
        r"experience[:\s]+(\d+)\+?\s*years?",
        r"(\d+)\+?\s*yrs",
    ]
    for p in patterns:
        match = re.search(p, text.lower())
        if match:
            return float(match.group(1))
    year_ranges = re.findall(r"(20\d\d|19\d\d)\s*[-]\s*(20\d\d|present)", text.lower())
    total = 0
    for start, end in year_ranges:
        if end == "present":
            end = "2024"
        try:
            total += int(end) - int(start)
        except ValueError:
            pass
    return float(min(total, 30))


def extract_skills_from_text(text):
    lower = text.lower()
    return sorted([skill for skill in SKILL_KEYWORDS if skill in lower])


def extract_skills_from_jd(jd_text):
    lower = jd_text.lower()
    return sorted([skill for skill in SKILL_KEYWORDS if skill in lower])


def tfidf_similarity(resume_text, jd_text):
    try:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        vectors = vectorizer.fit_transform([resume_text, jd_text])
        sim = cosine_similarity(vectors[0], vectors[1])[0][0]
        return round(float(sim), 4)
    except Exception:
        return 0.0


def score_resume(resume_text, jd_text, filename):
    resume_skills = set(extract_skills_from_text(resume_text))
    jd_skills = set(extract_skills_from_jd(jd_text))
    matched = sorted(resume_skills & jd_skills)
    missing = sorted(jd_skills - resume_skills)
    skill_score = (len(matched) / len(jd_skills) * 100) if jd_skills else 0
    tfidf_score = tfidf_similarity(resume_text, jd_text) * 100
    exp_years = extract_experience_years(resume_text)
    exp_score = min(exp_years * 5, 25)
    final_score = round(tfidf_score * 0.40 + skill_score * 0.45 + exp_score * 0.15, 1)
    final_score = min(final_score, 100)
    name = filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ").title()
    return {
        "name": name,
        "filename": filename,
        "email": extract_email(resume_text),
        "education": extract_education(resume_text),
        "experience_years": exp_years,
        "matched_skills": matched,
        "missing_skills": missing,
        "skill_score": round(skill_score, 1),
        "tfidf_score": round(tfidf_score, 1),
        "score": final_score,
        "rank": 0,
    }