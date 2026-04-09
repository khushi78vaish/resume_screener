const API_BASE = "http://localhost:5000/api";

// ─── File Upload Handling ────────────────────────────────────────────────────
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("resumeFiles");
const fileList = document.getElementById("fileList");
const charCount = document.getElementById("charCount");
const jdTextarea = document.getElementById("jobDescription");

let selectedFiles = [];

jdTextarea.addEventListener("input", () => {
  charCount.textContent = jdTextarea.value.length;
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const files = Array.from(e.dataTransfer.files).filter(isValidFile);
  addFiles(files);
});

fileInput.addEventListener("change", () => {
  const files = Array.from(fileInput.files).filter(isValidFile);
  addFiles(files);
  fileInput.value = "";
});

function isValidFile(file) {
  const valid = [".pdf", ".doc", ".docx", ".txt"];
  return valid.some(ext => file.name.toLowerCase().endsWith(ext));
}

function addFiles(files) {
  files.forEach(f => {
    if (!selectedFiles.find(sf => sf.name === f.name)) {
      selectedFiles.push(f);
    }
  });
  renderFileList();
}

function removeFile(name) {
  selectedFiles = selectedFiles.filter(f => f.name !== name);
  renderFileList();
}

function renderFileList() {
  fileList.innerHTML = "";
  selectedFiles.forEach(file => {
    const ext = file.name.split(".").pop().toUpperCase();
    const size = (file.size / 1024).toFixed(1) + " KB";
    const item = document.createElement("div");
    item.className = "file-item";
    item.innerHTML = `
      <span class="file-icon">📄</span>
      <span class="file-name">${file.name}</span>
      <span class="file-size">${size}</span>
      <span class="file-size" style="cursor:pointer;color:#e8547a" onclick="removeFile('${file.name}')">✕</span>
    `;
    fileList.appendChild(item);
  });
}

// ─── Screening ───────────────────────────────────────────────────────────────
async function screenResumes() {
  const jd = jdTextarea.value.trim();
  const statusMsg = document.getElementById("statusMsg");
  const screenBtn = document.getElementById("screenBtn");

  if (!jd) {
    setStatus("Please enter a job description.", "error");
    return;
  }
  if (selectedFiles.length === 0) {
    setStatus("Please upload at least one resume.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("job_description", jd);
  selectedFiles.forEach(f => formData.append("resumes", f));

  setStatus("", "");
  screenBtn.disabled = true;
  showLoader(true);

  try {
    const response = await fetch(`${API_BASE}/screen`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Server error");
    }

    renderResults(data.candidates, data.total);
    setStatus(`✓ ${data.total} resume(s) screened successfully.`, "success");

    document.getElementById("results-section").style.display = "block";
    setTimeout(() => {
      document.getElementById("results-section").scrollIntoView({ behavior: "smooth" });
    }, 100);

  } catch (err) {
    if (err.message.includes("Failed to fetch")) {
      setStatus("⚠ Cannot connect to Flask server. Is it running on port 5000?", "error");
    } else {
      setStatus(`Error: ${err.message}`, "error");
    }
  } finally {
    screenBtn.disabled = false;
    showLoader(false);
  }
}

function setStatus(msg, type) {
  const el = document.getElementById("statusMsg");
  el.textContent = msg;
  el.className = "status-msg " + type;
}

function showLoader(show) {
  const overlay = document.getElementById("loaderOverlay");
  overlay.classList.toggle("active", show);
}

// ─── Results Rendering ────────────────────────────────────────────────────────
function renderResults(candidates, total) {
  document.getElementById("totalCount").textContent = total;

  renderStats(candidates);
  renderCards(candidates);
}

function renderStats(candidates) {
  const statsRow = document.getElementById("statsRow");
  if (!candidates.length) return;

  const avgScore = (candidates.reduce((s, c) => s + c.score, 0) / candidates.length).toFixed(1);
  const topScore = candidates[0]?.score?.toFixed(1) || 0;
  const avgExp = (candidates.reduce((s, c) => s + (c.experience_years || 0), 0) / candidates.length).toFixed(1);
  const totalSkills = new Set(candidates.flatMap(c => c.matched_skills || [])).size;

  const stats = [
    { label: "Total Screened", value: candidates.length },
    { label: "Top Score", value: topScore + "%" },
    { label: "Avg Score", value: avgScore + "%" },
    { label: "Unique Skills Found", value: totalSkills },
  ];

  statsRow.innerHTML = stats.map((s, i) => `
    <div class="stat-card" style="animation-delay:${i * 0.08}s">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.value}</div>
    </div>
  `).join("");
}

function renderCards(candidates) {
  const grid = document.getElementById("candidatesGrid");

  grid.innerHTML = candidates.map((c, i) => {
    const rankClass = i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : "";
    const cardClass = i < 3 ? `rank-${i + 1}` : "";
    const matchedShow = (c.matched_skills || []).slice(0, 5);
    const matchedExtra = (c.matched_skills || []).length - matchedShow.length;
    const missingShow = (c.missing_skills || []).slice(0, 3);

    const scoreColor = c.score >= 70 ? "var(--accent2)" : c.score >= 40 ? "var(--accent)" : "var(--accent3)";

    return `
    <div class="candidate-card ${cardClass}" style="animation-delay:${i * 0.06}s" onclick="toggleDetail(${i})">
      <div class="rank-badge ${rankClass}">#${c.rank}</div>

      <div class="candidate-info">
        <div class="candidate-name">${escHtml(c.name)}</div>
        <div class="candidate-meta">
          <span class="meta-item">✉ ${escHtml(c.email || "N/A")}</span>
          <span class="meta-dot">·</span>
          <span class="meta-item">🎓 ${escHtml(c.education || "N/A")}</span>
          <span class="meta-dot">·</span>
          <span class="meta-item">⏱ ${c.experience_years || 0} yrs exp</span>
        </div>
        <div class="skills-row">
          ${matchedShow.map(s => `<span class="skill-tag">✓ ${escHtml(s)}</span>`).join("")}
          ${matchedExtra > 0 ? `<span class="skill-overflow">+${matchedExtra} more</span>` : ""}
          ${missingShow.map(s => `<span class="skill-tag missing">✗ ${escHtml(s)}</span>`).join("")}
        </div>
      </div>

      <div class="score-col">
        <div class="score-circle">
          <div class="score-number" style="color:${scoreColor}">${c.score}</div>
          <div class="score-pct">/ 100</div>
        </div>
        <div class="score-bar-wrap">
          <div class="score-bar" style="width:${c.score}%;background:${scoreColor}"></div>
        </div>
        <div class="expand-toggle" id="toggle-${i}">▼ Details</div>
      </div>

      <div class="detail-row" id="detail-${i}">
        <div>
          <div class="detail-block-label">Score Breakdown</div>
          <div class="score-breakdown">
            ${breakdown("Skill Match", c.skill_score || 0)}
            ${breakdown("TF-IDF Sim.", c.tfidf_score || 0)}
            ${breakdown("Experience", Math.min((c.experience_years || 0) * 5, 25) / 25 * 100)}
          </div>
        </div>
        <div>
          <div class="detail-block-label">Missing Skills</div>
          <div class="skills-row">
            ${(c.missing_skills || []).length === 0
              ? '<span style="color:var(--accent2);font-size:13px">✓ All required skills matched!</span>'
              : (c.missing_skills || []).map(s => `<span class="skill-tag missing">✗ ${escHtml(s)}</span>`).join("")
            }
          </div>
        </div>
      </div>
    </div>
  `;
  }).join("");
}

function breakdown(label, pct) {
  const val = Math.min(Math.round(pct), 100);
  return `
    <div class="breakdown-item">
      <span class="breakdown-label">${label}</span>
      <div class="breakdown-bar-wrap">
        <div class="breakdown-bar" style="width:${val}%"></div>
      </div>
      <span class="breakdown-val">${val}%</span>
    </div>
  `;
}

function toggleDetail(i) {
  const detail = document.getElementById(`detail-${i}`);
  const toggle = document.getElementById(`toggle-${i}`);
  const isOpen = detail.classList.contains("open");
  detail.classList.toggle("open", !isOpen);
  toggle.textContent = isOpen ? "▼ Details" : "▲ Close";
}

function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}