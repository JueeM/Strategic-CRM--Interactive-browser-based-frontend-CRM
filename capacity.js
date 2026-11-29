/* capacity.js — Capacity Board (Novelty II)
   3 active projects per consultant. The UI blocks a fourth with a
   clear, actionable error instead of letting it slip through. */

CRM.init("capacity");

const S = CRM.state;
const STATUS_LABEL = { available: "Available", warning: "Warning: 1 slot left", full: "Full — cannot assign" };

/* shared timeline window across every project, for comparable strips */
function windowRange() {
  const starts = S.projects.map(p => +new Date(p.start));
  const ends   = S.projects.map(p => +new Date(p.end));
  return { min: Math.min(...starts), max: Math.max(...ends) };
}

/* --------------------------- render ------------------------------ */
function render() {
  renderSummary();
  renderConsultants();
}

function renderSummary() {
  const totalSlots = S.consultants.length * CRM.MAX_ACTIVE;
  const used = S.projects.filter(p => p.status === "active").length;
  const free = totalSlots - used;
  const full = S.consultants.filter(c => CRM.capacity(c.id).status === "full").length;

  document.getElementById("summary").innerHTML = `
    <span class="summary__big">${free} / ${totalSlots}</span>
    <span class="summary__text">
      project slots free across ${S.consultants.length} consultants.
      ${full} consultant${full === 1 ? " is" : "s are"} full.
    </span>`;
}

function renderConsultants() {
  const win = windowRange();
  const span = win.max - win.min || 1;

  document.getElementById("consultants").innerHTML = S.consultants.map(c => {
    const cap = CRM.capacity(c.id);
    const active = CRM.activeProjects(c.id);
    const all = S.projects.filter(p => p.consultantId === c.id);

    const slots = Array.from({ length: cap.max }, (_, i) =>
      `<div class="meter__slot ${i < cap.used ? "is-used-" + cap.status : ""}"></div>`).join("");

    const projectRows = all.length ? all.map(p => {
      const cls = p.status === "completed" ? "is-done" : p.status === "on-hold" ? "is-hold" : "";
      const markBtn = p.status === "active"
        ? `<button class="btn btn--sm btn--ghost" data-done="${p.id}">Mark completed</button>` : "";
      return `
        <div class="project ${cls}">
          <span class="project__bar"></span>
          <div class="project__main">
            <div class="project__name">${p.name}</div>
            <div class="project__meta">${CRM.client(p.clientId).name} · ends ${CRM.dateLabel(p.end)}</div>
          </div>
          ${markBtn}
        </div>`;
    }).join("") : `<div class="projects__empty">No projects yet. All ${cap.max} slots are free.</div>`;

    const bars = active.map((p, i) => {
      const left  = (+new Date(p.start) - win.min) / span * 100;
      const width = (+new Date(p.end)   - +new Date(p.start)) / span * 100;
      return `<div class="timeline__bar" style="left:${left.toFixed(1)}%;width:${Math.max(width,3).toFixed(1)}%;top:${5 + i * 9}px"></div>`;
    }).join("");
    const trackH = active.length ? 10 + active.length * 9 : 26;

    return `
      <article class="person">
        <div class="person__head">
          <div>
            <div class="person__name">${c.name}</div>
            <div class="person__role">${c.role}</div>
          </div>
          <span class="badge badge--${cap.status}"><span class="dot"></span>${STATUS_LABEL[cap.status]}</span>
        </div>

        <div>
          <div class="meter">${slots}</div>
          <div class="meter__label">${cap.used} of ${cap.max} slots used</div>
        </div>

        <div class="projects">${projectRows}</div>

        <div class="timeline">
          <div class="timeline__track" style="height:${trackH}px">${bars}</div>
          <div class="timeline__ends">
            <span>${CRM.dateLabel(new Date(win.min).toISOString().slice(0,10))}</span>
            <span>${CRM.dateLabel(new Date(win.max).toISOString().slice(0,10))}</span>
          </div>
        </div>
      </article>`;
  }).join("");

  document.querySelectorAll("[data-done]").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = S.projects.find(x => x.id === btn.dataset.done);
      p.status = "completed";
      CRM.save();
      render();
      CRM.toast(`"${p.name}" marked completed — a slot opened up.`, "success");
    });
  });
}

/* --------------------- assign new project ------------------------ */
document.getElementById("assignBtn").addEventListener("click", openAssign);

function openAssign() {
  const clientOpts = S.clients.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  const consultantOpts = S.consultants.map(c => {
    const cap = CRM.capacity(c.id);
    const full = cap.status === "full";
    return `<option value="${c.id}" ${full ? "data-full='1'" : ""}>
      ${c.name} (${cap.used}/${cap.max})${full ? " — FULL" : ""}
    </option>`;
  }).join("");

  const today = new Date().toISOString().slice(0, 10);

  CRM.openModal("Assign new project", `
    <div class="field">
      <label>Project name</label>
      <input class="input" id="a-name" placeholder="New engagement" />
      <div class="field__error" id="a-name-err"></div>
    </div>
    <div class="field">
      <label>Client</label>
      <select class="input" id="a-client">${clientOpts}</select>
    </div>
    <div class="field">
      <label>Consultant</label>
      <select class="input" id="a-consultant">${consultantOpts}</select>
    </div>
    <div class="assign-block" id="a-guard"></div>
    <div class="row" style="gap:12px">
      <div class="field" style="flex:1">
        <label>Start date</label>
        <input class="input" id="a-start" type="date" value="${today}" />
      </div>
      <div class="field" style="flex:1">
        <label>End date</label>
        <input class="input" id="a-end" type="date" />
      </div>
    </div>
    <div class="field__error" id="a-date-err"></div>
    <div class="modal__actions">
      <button class="btn btn--ghost" id="a-cancel">Cancel</button>
      <button class="btn btn--primary" id="a-save">Assign project</button>
    </div>
  `, {
    onMount(body) {
      const consultantSel = body.querySelector("#a-consultant");
      const guard   = body.querySelector("#a-guard");
      const saveBtn = body.querySelector("#a-save");

      // live guardrail feedback as the consultant changes
      function refreshGuard() {
        const res = CRM.canAssign(consultantSel.value);
        if (!res.ok) {
          guard.innerHTML = `<div class="notice notice--error">Blocked: ${res.reason}</div>`;
          saveBtn.disabled = true;
        } else {
          const cap = CRM.capacity(consultantSel.value);
          guard.innerHTML = cap.status === "warning"
            ? `<div class="notice notice--warn">Heads up: this is their last free slot (${cap.used}/${cap.max}).</div>`
            : "";
          saveBtn.disabled = false;
        }
      }
      consultantSel.addEventListener("change", refreshGuard);
      refreshGuard();

      body.querySelector("#a-cancel").onclick = CRM.closeModal;

      saveBtn.onclick = () => {
        const name  = body.querySelector("#a-name").value.trim();
        const start = body.querySelector("#a-start").value;
        const end   = body.querySelector("#a-end").value;
        const consultantId = consultantSel.value;

        body.querySelector("#a-name-err").textContent = "";
        body.querySelector("#a-date-err").textContent = "";

        // the guardrail — checked again at submit, never bypassed
        const res = CRM.canAssign(consultantId);
        if (!res.ok) { CRM.toast("Assignment blocked: consultant is at capacity.", "error"); return; }

        let ok = true;
        if (!name) { body.querySelector("#a-name-err").textContent = "Name the project."; ok = false; }
        if (!end || end < start) { body.querySelector("#a-date-err").textContent = "End date must be on or after the start date."; ok = false; }
        if (!ok) return;

        S.projects.push({
          id: CRM.uid("p"),
          name,
          clientId: body.querySelector("#a-client").value,
          consultantId,
          start, end,
          status: "active"
        });
        CRM.save();
        CRM.closeModal();
        render();
        CRM.toast(`"${name}" assigned to ${CRM.consultant(consultantId).name}.`, "success");
      };
    }
  });
}

render();
