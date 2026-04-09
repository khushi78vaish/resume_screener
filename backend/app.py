from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from extractor import extract_text_from_file
from scorer import score_resume
from database import init_db, save_candidate, get_all_candidates, clear_candidates

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize database
init_db()


@app.route("/api/screen", methods=["POST"])
def screen_resumes():
    """Upload resumes + job description, returns ranked candidates."""
    job_description = request.form.get("job_description", "")
    files = request.files.getlist("resumes")

    if not job_description.strip():
        return jsonify({"error": "Job description is required"}), 400
    if not files:
        return jsonify({"error": "At least one resume is required"}), 400

    clear_candidates()
    results = []

    for file in files:
        if file.filename == "":
            continue

        filepath = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(filepath)

        try:
            text = extract_text_from_file(filepath)
            scored = score_resume(text, job_description, file.filename)
            save_candidate(scored)
            results.append(scored)

        except Exception as e:
            results.append({
                "name": file.filename,
                "score": 0,
                "matched_skills": [],
                "missing_skills": [],
                "experience_years": 0,
                "education": "Unknown",
                "email": "N/A",
                "error": str(e)
            })

    # Sort and rank
    results.sort(key=lambda x: x["score"], reverse=True)

    for i, r in enumerate(results):
        r["rank"] = i + 1

    return jsonify({
        "candidates": results,
        "total": len(results)
    })


@app.route("/api/candidates", methods=["GET"])
def get_candidates():
    """Return all saved candidates from DB."""
    candidates = get_all_candidates()
    return jsonify({"candidates": candidates})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    print("🚀 Flask app starting...")
    app.run(debug=True, port=5000)