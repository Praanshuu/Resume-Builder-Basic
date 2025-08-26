// ---------- Utilities ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) =>
  Array.from(root.querySelectorAll(sel));

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, v);
  }
  for (const ch of children) {
    if (ch == null) continue;
    node.appendChild(
      typeof ch === "string" ? document.createTextNode(ch) : ch
    );
  }
  return node;
}

function visible(section, show) {
  if (show) section.classList.add("visible");
  else section.classList.remove("visible");
}

// ---------- Progress Bar ----------
const progressBar = $("#progressBar");
const progressLabel = $("#progressLabel");
function computeProgress() {
  const requiredFields = ["#name", "#email", "#phone", "#summary"];
  const baseInputs = requiredFields.map((sel) => $(sel)).filter(Boolean);
  let filled = baseInputs.filter(
    (inp) => inp.value.trim().length > 0
  ).length;

  // + skills
  filled += selectedSkills.size > 0 ? 1 : 0;
  const hasEdu = eduList.filter(Boolean).some(
    (x) => x.degree || x.school || x.year || x.details
  );
  filled += hasEdu ? 1 : 0;

  const hasExp = expList.filter(Boolean).some(
    (x) => x.role || x.company || x.period || x.bullets
  );
  filled += hasExp ? 1 : 0;


  const total = baseInputs.length + 3;
  const pct = Math.round((filled / total) * 100);
  progressBar.style.width = pct + "%";
  progressLabel.textContent = pct + "%";
}

// ---------- Skills ----------
const defaultSkills = [
  "HTML",
  "CSS",
  "JavaScript",
  "React",
  "Node.js",
  "Express",
  "MongoDB",
  "TypeScript",
  "Tailwind",
  "Git",
  "REST APIs",
  "UI/UX",
];
const skillsPool = $("#skillsPool");
const pvSkills = $("#pvSkills");
const pvSkillsSec = $("#pvSkillsSec");
const customSkillInput = $("#customSkill");
const addSkillBtn = $("#addSkillBtn");
const clearSkillsBtn = $("#clearSkillsBtn");

const selectedSkills = new Set();

function renderSkillChips() {
  skillsPool.innerHTML = "";
  [...new Set([...defaultSkills, ...selectedSkills])].forEach((s) => {
    const active = selectedSkills.has(s);
    const chip = el(
      "button",
      {
        type: "button",
        class: "skill-tag" + (active ? " active" : ""),
        "data-skill": s,
      },
      s
    );
    chip.addEventListener("click", () => toggleSkill(s));
    skillsPool.appendChild(chip);
  });
}

function toggleSkill(skill) {
  if (selectedSkills.has(skill)) selectedSkills.delete(skill);
  else selectedSkills.add(skill);
  renderSkillChips();
  renderSkillsPreview();
  computeProgress();
}

function renderSkillsPreview() {
  pvSkills.innerHTML = "";
  selectedSkills.forEach((s) =>
    pvSkills.appendChild(el("span", { class: "pill" }, s))
  );
  visible(pvSkillsSec, selectedSkills.size > 0);
}

addSkillBtn.addEventListener("click", () => {
  const s = customSkillInput.value.trim();
  if (!s) return;
  selectedSkills.add(s);
  customSkillInput.value = "";
  renderSkillChips();
  renderSkillsPreview();
  computeProgress();
});
clearSkillsBtn.addEventListener("click", () => {
  selectedSkills.clear();
  renderSkillChips();
  renderSkillsPreview();
  computeProgress();
});

// ---------- Education ----------
const eduContainer = $("#eduContainer");
const pvEdu = $("#pvEdu");
const pvEduSec = $("#pvEduSec");
const eduList = []; // {degree, school, year, details}

function addEduRow(data = {}) {
  const idx = eduList.length;
  const row = el("div", { class: "row" });
  row.append(
    el(
      "div",
      {},
      el("label", {}, "Degree/Program"),
      el("input", {
        type: "text",
        placeholder: "B.Tech in CSE",
        value: data.degree || "",
        "data-field": "degree",
        "data-idx": idx,
      })
    ),
    el(
      "div",
      {},
      el("label", {}, "School/University"),
      el("input", {
        type: "text",
        placeholder: "BIT Durg",
        value: data.school || "",
        "data-field": "school",
        "data-idx": idx,
      })
    )
  );
  const row2 = el("div", { class: "row" });
  row2.append(
    el(
      "div",
      {},
      el("label", {}, "Year(s)"),
      el("input", {
        type: "text",
        placeholder: "2021 – 2025",
        value: data.year || "",
        "data-field": "year",
        "data-idx": idx,
      })
    ),
    el(
      "div",
      {},
      el("label", {}, "Details (optional)"),
      el("input", {
        type: "text",
        placeholder: "CGPA 8.2, relevant coursework...",
        value: data.details || "",
        "data-field": "details",
        "data-idx": idx,
      })
    )
  );
  const actions = el(
    "div",
    { class: "flex" },
    el("button", { type: "button", class: "btn ghost" }, "Remove")
  );
  const wrap = el("div", { class: "row-1", "data-idx": idx });
  wrap.append(row, row2, actions, el("div", { class: "divider" }));
  actions.firstChild.addEventListener("click", () => {
    const i = parseInt(wrap.getAttribute("data-idx"));
    eduList[i] = null; // mark removed
    wrap.remove();
    renderEduPreview();
    computeProgress();
  });

  ["input"].forEach((evt) => {
    wrap.addEventListener(evt, (e) => {
      const field = e.target.getAttribute("data-field");
      if (!field) return;
      const i = parseInt(e.target.getAttribute("data-idx"));
      eduList[i] = eduList[i] || {
        degree: "",
        school: "",
        year: "",
        details: "",
      };
      eduList[i][field] = e.target.value;
      renderEduPreview();
      computeProgress();
    });
  });

  eduContainer.appendChild(wrap);
  // seed list slot
  eduList.push({
    degree: data.degree || "",
    school: data.school || "",
    year: data.year || "",
    details: data.details || "",
  });
  renderEduPreview();
  computeProgress();
}

function renderEduPreview() {
  pvEdu.innerHTML = "";
  const items = eduList
    .filter(Boolean)
    .filter((x) => x.degree || x.school || x.year || x.details);
  items.forEach((ed) => {
    const item = el("div", { class: "item" });
    item.append(
      el("div", { class: "top" }, el("div", {}, ed.degree || "")),
      el(
        "div",
        { class: "meta" },
        (ed.school || "") + (ed.year ? " • " + ed.year : "")
      ),
      el("div", { class: "meta" }, ed.details || "")
    );
    pvEdu.appendChild(item);
  });
  visible(pvEduSec, items.length > 0);
}

// ---------- Experience ----------
const expContainer = $("#expContainer");
const pvExp = $("#pvExp");
const pvExpSec = $("#pvExpSec");
const expList = []; // {role, company, period, bullets}

function addExpRow(data = {}) {
  const idx = expList.length;
  const row = el("div", { class: "row" });
  row.append(
    el(
      "div",
      {},
      el("label", {}, "Job Title/Role"),
      el("input", {
        type: "text",
        placeholder: "Frontend Intern",
        value: data.role || "",
        "data-field": "role",
        "data-idx": idx,
      })
    ),
    el(
      "div",
      {},
      el("label", {}, "Company"),
      el("input", {
        type: "text",
        placeholder: "Acme Corp",
        value: data.company || "",
        "data-field": "company",
        "data-idx": idx,
      })
    )
  );
  const row2 = el("div", { class: "row" });
  row2.append(
    el(
      "div",
      {},
      el("label", {}, "Period"),
      el("input", {
        type: "text",
        placeholder: "Jun 2024 – Aug 2024",
        value: data.period || "",
        "data-field": "period",
        "data-idx": idx,
      })
    ),
    el(
      "div",
      {},
      el("label", {}, "Highlights (comma separated)"),
      el("input", {
        type: "text",
        placeholder: "Built X, improved Y, led Z",
        value: data.bullets || "",
        "data-field": "bullets",
        "data-idx": idx,
      })
    )
  );
  const actions = el(
    "div",
    { class: "flex" },
    el("button", { type: "button", class: "btn ghost" }, "Remove")
  );
  const wrap = el("div", { class: "row-1", "data-idx": idx });
  wrap.append(row, row2, actions, el("div", { class: "divider" }));

  actions.firstChild.addEventListener("click", () => {
    const i = parseInt(wrap.getAttribute("data-idx"));
    expList[i] = null;
    wrap.remove();
    renderExpPreview();
    computeProgress();
  });

  wrap.addEventListener("input", (e) => {
    const field = e.target.getAttribute("data-field");
    if (!field) return;
    const i = parseInt(e.target.getAttribute("data-idx"));
    expList[i] = expList[i] || {
      role: "",
      company: "",
      period: "",
      bullets: "",
    };
    expList[i][field] = e.target.value;
    renderExpPreview();
    computeProgress();
  });

  expContainer.appendChild(wrap);
  expList.push({
    role: data.role || "",
    company: data.company || "",
    period: data.period || "",
    bullets: data.bullets || "",
  });
  renderExpPreview();
  computeProgress();
}

function renderExpPreview() {
  pvExp.innerHTML = "";
  const items = expList
    .filter(Boolean)
    .filter((x) => x.role || x.company || x.period || x.bullets);
  items.forEach((ex) => {
    const item = el("div", { class: "item" });
    const bulletList = (ex.bullets || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    item.append(
      el(
        "div",
        { class: "top" },
        el("div", {}, ex.role || ""),
        el("div", { class: "meta" }, ex.period || "")
      ),
      el("div", { class: "meta" }, ex.company || "")
    );
    if (bulletList.length) {
      const ul = el("ul", { style: "margin:6px 0 0 18px; padding:0" });
      bulletList.forEach((b) => ul.appendChild(el("li", {}, b)));
      item.appendChild(ul);
    }
    pvExp.appendChild(item);
  });
  visible(pvExpSec, items.length > 0);
}

// ---------- Basic fields to preview ----------
const nameInput = $("#name");
const emailInput = $("#email");
const phoneInput = $("#phone");
const roleInput = $("#role");
const summaryInput = $("#summary");

const pvName = $("#pvName");
const pvContact = $("#pvContact");
const pvSummary = $("#pvSummary");
const pvSummarySec = $("#pvSummarySec");

function updateHeader() {
  const name = nameInput.value.trim() || "Your Name";
  const role = roleInput.value.trim();
  pvName.textContent = role ? `${name} — ${role}` : name;

  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const parts = [];
  if (email) parts.push(email);
  if (phone) parts.push(phone);
  pvContact.textContent = parts.join(" • ") || "Email • Phone";
}

function updateSummary() {
  const t = summaryInput.value.trim();
  pvSummary.textContent = t;
  visible(pvSummarySec, t.length > 0);
}

[nameInput, emailInput, phoneInput, roleInput].forEach((inp) =>
  inp.addEventListener("input", () => {
    updateHeader();
    computeProgress();
  })
);
summaryInput.addEventListener("input", () => {
  updateSummary();
  computeProgress();
});

// ---------- Buttons ----------
$("#addEduBtn").addEventListener("click", () => addEduRow());
$("#addExpBtn").addEventListener("click", () => addExpRow());
$("#printBtn").addEventListener("click", () => window.print());

$("#resumeForm").addEventListener("reset", () => {
  setTimeout(() => {
    // wait for native reset
    selectedSkills.clear();
    renderSkillChips();
    renderSkillsPreview();
    eduList.length = 0;
    expList.length = 0;
    eduContainer.innerHTML = "";
    expContainer.innerHTML = "";
    updateHeader();
    updateSummary();
    renderEduPreview();
    renderExpPreview();
    computeProgress();
  });
});

// Sample data (for demo/testing)
$("#sampleBtn").addEventListener("click", () => {
  nameInput.value = "Pranshu Sahu";
  emailInput.value = "pranshu@example.com";
  phoneInput.value = "+91 90000 12345";
  roleInput.value = "Full‑Stack Developer";
  summaryInput.value =
    "Full‑stack dev with a love for clean UI and practical DX. Built secure dashboards, optimized API performance, and shipped products used by 10k+ users.";
  [
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "Express",
    "MongoDB",
    "Tailwind",
    "Git",
  ].forEach(toggleSkill);
  addEduRow({
    degree: "B.Tech in Computer Science and Engineering",
    school: "BIT Durg",
    year: "2022 – 2026",
    details: "CGPA 8.1, Subjects: DSA, DBMS, OS",
  });
  addExpRow({
    role: "Frontend Developer (Intern)",
    company: "Acme Corp",
    period: "May 2024 – Aug 2024",
    bullets:
      "Built component library, Improved Lighthouse score from 64 to 92, Implemented CI/CD",
  });
  addExpRow({
    role: "Freelance Web Developer",
    company: "Self-Employed",
    period: "2023 – Present",
    bullets:
      "Delivered 8+ websites, Integrated payments, SEO improvements",
  });
  updateHeader();
  updateSummary();
  computeProgress();
});

// ---------- Init ----------
function init() {
  renderSkillChips();
  updateHeader();
  updateSummary();
  computeProgress();
}

init();