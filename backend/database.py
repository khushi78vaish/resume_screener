import sqlite3
import json

DB_PATH = "data/candidates.db"


def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS candidates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            filename TEXT,
            email TEXT,
            education TEXT,
            experience_years REAL,
            matched_skills TEXT,
            missing_skills TEXT,
            skill_score REAL,
            tfidf_score REAL,
            score REAL,
            rank INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


def save_candidate(data: dict):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        INSERT INTO candidates
        (name, filename, email, education, experience_years,
         matched_skills, missing_skills, skill_score, tfidf_score, score, rank)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("name"),
        data.get("filename"),
        data.get("email"),
        data.get("education"),
        data.get("experience_years"),
        json.dumps(data.get("matched_skills", [])),
        json.dumps(data.get("missing_skills", [])),
        data.get("skill_score"),
        data.get("tfidf_score"),
        data.get("score"),
        data.get("rank"),
    ))
    conn.commit()
    conn.close()


def get_all_candidates():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT * FROM candidates ORDER BY score DESC")
    rows = c.fetchall()
    conn.close()
    result = []
    for row in rows:
        d = dict(row)
        d["matched_skills"] = json.loads(d["matched_skills"] or "[]")
        d["missing_skills"] = json.loads(d["missing_skills"] or "[]")
        result.append(d)
    return result


def clear_candidates():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM candidates")
    conn.commit()
    conn.close()