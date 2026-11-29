/* leads.js — Lead Pipeline (Novelty I)
   Drag-and-drop Kanban, live health badges, instant recalculation. */

CRM.init("leads");

const STAGES = ["New", "Contacted", "Qualified", "Proposal"];
const S = CRM.state;

const ui = { search: "", consultant: "", health: "", sort: "score" };
let draggingId = null;

/* -------------------- build consultant filter -------------------- */
const filterConsultant = document.getElementById("filterConsultant");
filterConsultant.innerHTML =
  `<option value="">All consultants</option>` +
  S.consultants.map(c => `<option value="${c.id}">${c.name}</option>`).join("");

/* --------------------------- render ------------------------------ */
function visibleLeads() {
  let leads = [...S.leads];

  if (ui.search) {
    const q = ui.search.toLowerCase();
    leads = leads.filter(l =>
      l.title.toLowerCase().includes(q) ||
      CRM.client(l.clientId).name.toLowerCase().includes(q));
  }
  if (ui.consultant) leads = leads.filter(l => l.consultantId === ui.consultant);
  if (ui.health)     leads = leads.filter(l => CRM.health(l.days).key === ui.health);

  leads.sort((a, b) => ui.sort === "value" ? b.value - a.value : CRM.score(b) - CRM.score(a));
  return leads;
}

function render() {
  const leads = visibleLeads();
  const board = document.getElementById("board");

  board.innerHTML = STAGES.map(stage => {
    const inStage = leads.filter(l => l.stage === stage);
    const colValue = inStage.reduce((s, l) => s + l.value, 0);
    return `
      <div class="column" data-stage="${stage}">
        <div class="column__head">
          <span class="column__name">${stage}</span>
          <span class="column__meta"><span class="column__count">${inStage.length}</span></span>
        </div>
        <div class="column__value">${CRM.moneyShort(colValue)}</div>
        <div class="column__drop" data-stage="${stage}">
          ${inStage.map(cardHTML).join("") ||
            `<div class="empty" style="padding:18px 8px">No leads here</div>`}
        </div>
      </div>`;
  }).join("");

  document.getElementById("leadCount").textContent =
    `Showing ${leads.length} of ${S.leads.length} leads · drag a card to change its stage.`;

  wireDnD();
  wireCardButtons();
}

function cardHTML(l) {
  const h = CRM.health(l.days);
  return `
    <article class="lead lead--${h.key}" draggable="true" data-id="${l.id}">
      <div class="lead__title">${l.title}</div>
      <div class="lead__client">${CRM.client(l.clientId).name} · ${CRM.consultant(l.consultantId).name}</div>
      <div class="lead__value">${CRM.money(l.value)}</div>
      <div class="lead__row">
        <span class="badge badge--${h.key}"><span class="dot"></span>${h.label}</span>
        <span class="lead__score">Score <b>${CRM.score(l).toFixed(1)}</b></span>
      </div>
      <div class="lead__meta">${CRM.daysAgo(l.days)}</div>
      <button class="lead__log" data-log="${l.id}">Log contact today</button>
    </article>`;
}

/* ----------------------- drag and drop --------------------------- */
function wireDnD() {
  document.querySelectorAll(".lead").forEach(card => {
    card.addEventListener("dragstart", () => {
      draggingId = card.dataset.id;
      card.classList.add("dragging");
    });
    card.addEventListener("dragend", () => {
      draggingId = null;
      card.classList.remove("dragging");
      document.querySelectorAll(".column").forEach(c => c.classList.remove("drag-over"));
    });
  });

  document.querySelectorAll(".column").forEach(col => {
    col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("drag-over"); });
    col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
    col.addEventListener("drop", e => {
      e.preventDefault();
      const stage = col.dataset.stage;
      const lead = S.leads.find(l => l.id === draggingId);
      if (lead && lead.stage !== stage) {
        lead.stage = stage;
        CRM.save();
        render();
        CRM.toast(`Moved to ${stage}.`, "success");
      } else {
        col.classList.remove("drag-over");
      }
    });
  });
}

/* ---- per-card "Log contact today": instant recalculation -------- */
function wireCardButtons() {
  document.querySelectorAll("[data-log]").forEach(btn => {
    btn.addEventListener("click", () => {
      const lead = S.leads.find(l => l.id === btn.dataset.log);
      lead.days = 0;                 // reset recency -> weight 1.0 -> Hot
      CRM.save();
      render();
      CRM.toast(`Contact logged. Score is now ${CRM.score(lead).toFixed(1)}.`, "success");
    });
  });
}

/* --------------------------- add lead ---------------------------- */
document.getElementById("addLead").addEventListener("click", () => {
  const clientOpts     = S.clients.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  const consultantOpts = S.consultants.map(c => `<option value="${c.id}">${c.name}</option>`).join("");

  CRM.openModal("New lead", `
    <div class="field">
      <label>Lead title</label>
      <input class="input" id="f-title" placeholder="e.g. Cloud migration assessment" />
      <div class="field__error" id="e-title"></div>
    </div>
    <div class="field">
      <label>Client</label>
      <select class="input" id="f-client">${clientOpts}</select>
    </div>
    <div class="field">
      <label>Consultant</label>
      <select class="input" id="f-consultant">${consultantOpts}</select>
    </div>
    <div class="field">
      <label>Deal value (₹)</label>
      <input class="input" id="f-value" type="number" min="0" step="10000" placeholder="500000" />
      <div class="field__error" id="e-value"></div>
    </div>
    <div class="field">
      <label>Days since last contact</label>
      <input class="input" id="f-days" type="number" min="0" value="0" />
    </div>
    <div class="field">
      <label>Stage</label>
      <select class="input" id="f-stage">${STAGES.map(s => `<option>${s}</option>`).join("")}</select>
    </div>
    <div class="modal__actions">
      <button class="btn btn--ghost" id="f-cancel">Cancel</button>
      <button class="btn btn--primary" id="f-save">Add lead</button>
    </div>
  `, {
    onMount(body) {
      body.querySelector("#f-cancel").onclick = CRM.closeModal;
      body.querySelector("#f-save").onclick = () => {
        const title = body.querySelector("#f-title").value.trim();
        const value = Number(body.querySelector("#f-value").value);
        let ok = true;
        body.querySelector("#e-title").textContent = "";
        body.querySelector("#e-value").textContent = "";
        if (!title) { body.querySelector("#e-title").textContent = "Give the lead a title."; ok = false; }
        if (!value || value <= 0) { body.querySelector("#e-value").textContent = "Enter a deal value above 0."; ok = false; }
        if (!ok) return;

        S.leads.push({
          id: CRM.uid("l"),
          title,
          clientId: body.querySelector("#f-client").value,
          consultantId: body.querySelector("#f-consultant").value,
          value,
          days: Math.max(0, Number(body.querySelector("#f-days").value) || 0),
          stage: body.querySelector("#f-stage").value
        });
        CRM.save();
        CRM.closeModal();
        render();
        CRM.toast("Lead added.", "success");
      };
    }
  });
});

/* --------------------------- controls ---------------------------- */
document.getElementById("search").addEventListener("input", e => { ui.search = e.target.value; render(); });
filterConsultant.addEventListener("change", e => { ui.consultant = e.target.value; render(); });
document.getElementById("filterHealth").addEventListener("change", e => { ui.health = e.target.value; render(); });
document.querySelectorAll(".seg").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".seg").forEach(x => x.classList.remove("is-active"));
  b.classList.add("is-active");
  ui.sort = b.dataset.sort;
  render();
}));

render();
