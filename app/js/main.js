const state = {
  jobs: [],
  skills: [],
  certs: [],
  awards: []
};

const byId = (id) => document.getElementById(id);

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function addItem(kind) {
  if (kind === "jobs") {
    const title = byId("strJobTitle").value.trim();
    const company = byId("strJobCompany").value.trim();
    const dates = byId("strJobDates").value.trim();
    const details = byId("strJobDetails").value.trim();
    if (!title || !company) return;
    state.jobs.push({ id: crypto.randomUUID(), title, company, dates, details, selected: true });
    ["strJobTitle", "strJobCompany", "strJobDates", "strJobDetails"].forEach((id) => (byId(id).value = ""));
  }

  if (kind === "skills") {
    const category = byId("strSkillCategory").value.trim();
    const name = byId("strSkillName").value.trim();
    if (!category || !name) return;
    state.skills.push({ id: crypto.randomUUID(), category, name, selected: true });
    ["strSkillCategory", "strSkillName"].forEach((id) => (byId(id).value = ""));
  }

  if (kind === "certs") {
    const name = byId("strCertName").value.trim();
    const org = byId("strCertOrg").value.trim();
    if (!name) return;
    state.certs.push({ id: crypto.randomUUID(), name, org, selected: true });
    ["strCertName", "strCertOrg"].forEach((id) => (byId(id).value = ""));
  }

  if (kind === "awards") {
    const name = byId("strAwardName").value.trim();
    const year = byId("strAwardYear").value.trim();
    if (!name) return;
    state.awards.push({ id: crypto.randomUUID(), name, year, selected: true });
    ["strAwardName", "strAwardYear"].forEach((id) => (byId(id).value = ""));
  }

  render();
}

function removeItem(kind, id) {
  state[kind] = state[kind].filter((item) => item.id !== id);
  render();
}

function toggleItem(kind, id) {
  state[kind] = state[kind].map((item) => item.id === id ? { ...item, selected: !item.selected } : item);
  renderPreview();
  renderLists();
}

function renderLists() {
  byId("divJobsList").innerHTML = state.jobs.length ? state.jobs.map((job) => `
    <div class="form-check border rounded p-2 mb-2">
      <input class="form-check-input" type="checkbox" ${job.selected ? "checked" : ""} onchange="window.resumeApp.toggleItem('jobs','${job.id}')">
      <label class="form-check-label w-100">
        <strong>${escapeHtml(job.title)}</strong> - ${escapeHtml(job.company)}
        <div class="small text-muted">${escapeHtml(job.dates || "No dates")}</div>
      </label>
      <button class="btn btn-sm btn-link text-danger p-0" onclick="window.resumeApp.removeItem('jobs','${job.id}')">Remove</button>
    </div>`).join("") : '<p class="text-muted mb-0">No jobs added.</p>';

  byId("divSkillsList").innerHTML = state.skills.length ? state.skills.map((skill) => `
    <div class="form-check border rounded p-2 mb-2">
      <input class="form-check-input" type="checkbox" ${skill.selected ? "checked" : ""} onchange="window.resumeApp.toggleItem('skills','${skill.id}')">
      <label class="form-check-label w-100"><strong>${escapeHtml(skill.category)}:</strong> ${escapeHtml(skill.name)}</label>
      <button class="btn btn-sm btn-link text-danger p-0" onclick="window.resumeApp.removeItem('skills','${skill.id}')">Remove</button>
    </div>`).join("") : '<p class="text-muted mb-0">No skills added.</p>';

  byId("divCertsList").innerHTML = state.certs.length ? state.certs.map((cert) => `
    <div class="form-check border rounded p-2 mb-2">
      <input class="form-check-input" type="checkbox" ${cert.selected ? "checked" : ""} onchange="window.resumeApp.toggleItem('certs','${cert.id}')">
      <label class="form-check-label w-100">${escapeHtml(cert.name)} <span class="text-muted">${escapeHtml(cert.org || "")}</span></label>
      <button class="btn btn-sm btn-link text-danger p-0" onclick="window.resumeApp.removeItem('certs','${cert.id}')">Remove</button>
    </div>`).join("") : '<p class="text-muted mb-0">No certifications added.</p>';

  byId("divAwardsList").innerHTML = state.awards.length ? state.awards.map((award) => `
    <div class="form-check border rounded p-2 mb-2">
      <input class="form-check-input" type="checkbox" ${award.selected ? "checked" : ""} onchange="window.resumeApp.toggleItem('awards','${award.id}')">
      <label class="form-check-label w-100">${escapeHtml(award.name)} <span class="text-muted">${escapeHtml(award.year || "")}</span></label>
      <button class="btn btn-sm btn-link text-danger p-0" onclick="window.resumeApp.removeItem('awards','${award.id}')">Remove</button>
    </div>`).join("") : '<p class="text-muted mb-0">No awards added.</p>';
}

function renderPreview() {
  byId("txtPreviewName").textContent = byId("strFullName").value.trim() || "Your Name";
  byId("txtPreviewHeadline").textContent = byId("strHeadline").value.trim() || "Your Headline";
  byId("txtPreviewContact").textContent = byId("strContact").value.trim() || "email | phone | location | portfolio";
  byId("txtPreviewSummary").textContent = byId("strSummary").value.trim() || "Add a professional summary in the form.";

  const selectedJobs = state.jobs.filter((x) => x.selected);
  byId("divPreviewJobs").innerHTML = selectedJobs.length ? selectedJobs.map((job) => `
    <article class="mb-2">
      <div><strong>${escapeHtml(job.title)}</strong> | ${escapeHtml(job.company)}</div>
      <div class="small text-muted">${escapeHtml(job.dates || "")}</div>
      <div>${escapeHtml(job.details || "")}</div>
    </article>`).join("") : '<p class="text-muted fst-italic mb-0">Select and add jobs to include.</p>';

  const selectedSkills = state.skills.filter((x) => x.selected);
  byId("divPreviewSkills").innerHTML = selectedSkills.length
    ? `<p class="mb-0">${selectedSkills.map((skill) => `${escapeHtml(skill.category)}: ${escapeHtml(skill.name)}`).join(" | ")}</p>`
    : '<p class="text-muted fst-italic mb-0">Select skills to include.</p>';

  const selectedCerts = state.certs.filter((x) => x.selected);
  byId("divPreviewCerts").innerHTML = selectedCerts.length
    ? `<ul class="mb-0">${selectedCerts.map((cert) => `<li>${escapeHtml(cert.name)} ${cert.org ? `- ${escapeHtml(cert.org)}` : ""}</li>`).join("")}</ul>`
    : '<p class="text-muted fst-italic mb-0">Select certifications to include.</p>';

  const selectedAwards = state.awards.filter((x) => x.selected);
  byId("divPreviewAwards").innerHTML = selectedAwards.length
    ? `<ul class="mb-0">${selectedAwards.map((award) => `<li>${escapeHtml(award.name)} ${award.year ? `(${escapeHtml(award.year)})` : ""}</li>`).join("")}</ul>`
    : '<p class="text-muted fst-italic mb-0">Select awards to include.</p>';
}

function render() {
  renderLists();
  renderPreview();
}

function init() {
  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => addItem(button.dataset.add));
  });

  ["strFullName", "strHeadline", "strContact", "strSummary"].forEach((id) => {
    byId(id).addEventListener("input", renderPreview);
  });

  byId("btnPrintResume").addEventListener("click", () => window.print());
  byId("btnPrintResume").addEventListener("click", saveResume);
  byId("btnAskGemini").addEventListener("click", getGeminiSuggestions);

  render();
}

window.resumeApp = { removeItem, toggleItem };
window.addEventListener("DOMContentLoaded", init);

async function saveResume() {

  const payload = {

    strFullName: byId("strFullName").value.trim(),
    strHeadline : byId("strHeadline").value.trim(),
    strContact : byId("strContact").value.trim(),
    strSummary : byId("strSummary").value.trim(),
    strJob: JSON.stringify(state.jobs),
    strSkills: JSON.stringify(state.skills),
    strCerts: JSON.stringify(state.certs),
    strAwards: JSON.stringify(state.awards),
  };

  const baseApiUrl = "http://localhost:8000";

  const response = await fetch(`${baseApiUrl}/api/PostResume`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  console.log(data);

}

async function getGeminiSuggestions() {
  const prompt = byId("strAiPrompt").value.trim();
  const output = byId("divAiResponse");

  if (!prompt) {
    output.classList.remove("d-none");
    output.textContent = "Enter a prompt first.";
    return;
  }

  output.classList.remove("d-none");
  output.textContent = "Loading AI suggestions...";

  try {
    const response = await fetch("http://localhost:8000/api/gemini-suggestions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();
    if (!response.ok) {
      output.textContent = data.error || "Gemini request failed.";
      return;
    }

    output.textContent = data.text || "No response text returned.";
  } catch (error) {
    output.textContent = "Unable to reach the server API.";
    console.error(error);
  }
}
