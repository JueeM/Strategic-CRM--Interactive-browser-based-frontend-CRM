/* client360.js — Client 360
   Client list + search, a full profile, and an interaction timeline
   you can add to through a validated form. */

CRM.init("client360");

const S = CRM.state;
const TYPES = ["Call", "Email", "Meeting", "Proposal", "Note"];
let selectedId = S.clients[0].id;
let listFilter = "";

/* --------------------------- list -------------------------------- */
function renderList() {
  const q = listFilter.toLowerCase();
  const rows = S.clients.filter(c => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q));

  document.getElementById("clientList").innerHTML = rows.length ? rows.map(c => {
    const openLeads = S.leads.filter(l => l.clientId === c.id).length;
    return `
      <button class="client-row ${c.id === selectedId ? "is-active" : ""}" data-id="${c.id}">
        <div class="client-row__name">${c.name}</div>
        <div class="client-row__sub">${c.industry} · ${openLeads} open lead${openLeads === 1 ? "" : "s"}</div>
      </button>`;
  }).join("") : `<div class="empty">No clients match "${listFilter}".</div>`;

  document.querySelectorAll(".client-row").forEach(b =>
    b.addEventListener("click", () => { selectedId = b.dataset.id; renderList(); renderDetail(); }));
}

/* -------------------------- detail ------------------------------- */
function renderDetail() {
  const c = CRM.client(selectedId);
  const projects = S.projects.filter(p => p.clientId === c.id);
  const activeProjects = projects.filter(p => p.status === "active").length;
  const leads = S.leads.filter(l => l.clientId === c.id);
  const pipeline = leads.reduce((s, l) => s + l.value, 0);
  const events = S.interactions
    .filter(i => i.clientId === c.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  document.getElementById("detail").innerHTML = `
    <div class="detail__head">
      <div class="detail__title">${c.name}</div>
      <div class="detail__industry">${c.industry}</div>
      <div class="info-grid">
        <div class="info"><div class="info__label">Primary contact</div><div class="info__value">${c.contact}</div></div>
        <div class="info"><div class="info__label">Email</div><div class="info__value">${c.email}</div></div>
        <div class="info"><div class="info__label">Phone</div><div class="info__value">${c.phone}</div></div>
      </div>
      <div class="stats">
        <div class="stat"><div class="stat__n">${activeProjects}</div><div class="stat__l">Active projects</div></div>
        <div class="stat"><div class="stat__n">${leads.length}</div><div class="stat__l">Open leads</div></div>
        <div class="stat"><div class="stat__n">${CRM.moneyShort(pipeline)}</div><div class="stat__l">Lead pipeline</div></div>
        <div class="stat"><div class="stat__n">${events.length}</div><div class="stat__l">Interactions</div></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel__title">Log an interaction</div>
      <div class="log-form">
        <div class="field">
          <label>Type</label>
          <select class="input" id="i-type">${TYPES.map(t => `<option>${t}</option>`).join("")}</select>
        </div>
        <div class="field">
          <label>Date</label>
          <input class="input" id="i-date" type="date" value="${new Date().toISOString().slice(0,10)}" />
        </div>
        <div class="field">
          <label>Note</label>
          <input class="input" id="i-note" placeholder="What happened?" />
        </div>
        <button class="btn btn--primary" id="i-save">Log it</button>
      </div>
      <div class="form-error" id="i-error"></div>
    </div>

    <div class="panel">
      <div class="panel__title">Interaction timeline</div>
      ${events.length ? `<div class="timeline-list">${events.map(eventHTML).join("")}</div>`
                      : `<div class="empty">No interactions logged yet. Add the first one above.</div>`}
    </div>`;

  document.getElementById("i-save").addEventListener("click", () => logInteraction(c.id));
}

function eventHTML(ev) {
  const who = CRM.consultant(ev.consultantId);
  return `
    <div class="event">
      <div class="event__top">
        <span class="event__type">${ev.type}</span>
        <span class="event__date">${CRM.dateLabel(ev.date)}</span>
        <span class="event__who">· ${who ? who.name : "—"}</span>
      </div>
      <div class="event__note">${ev.note}</div>
    </div>`;
}

/* --------------------- validated log form ------------------------ */
function logInteraction(clientId) {
  const type = document.getElementById("i-type").value;
  const date = document.getElementById("i-date").value;
  const note = document.getElementById("i-note").value.trim();
  const err  = document.getElementById("i-error");
  err.textContent = "";

  if (!note)  { err.textContent = "Add a short note describing the interaction."; return; }
  if (!date)  { err.textContent = "Pick a date for the interaction."; return; }
  if (date > new Date().toISOString().slice(0,10)) { err.textContent = "The date can't be in the future."; return; }

  // attribute to the consultant on this client's newest lead, else the first consultant
  const lead = S.leads.find(l => l.clientId === clientId);
  S.interactions.push({
    id: CRM.uid("i"),
    clientId,
    consultantId: lead ? lead.consultantId : S.consultants[0].id,
    date, type, note
  });
  CRM.save();
  renderDetail();
  CRM.toast(`${type} logged for ${CRM.client(clientId).name}.`, "success");
}

/* --------------------------- boot -------------------------------- */
document.getElementById("clientSearch").addEventListener("input", e => { listFilter = e.target.value; renderList(); });
renderList();
renderDetail();
