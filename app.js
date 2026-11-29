/* =============================================================
   app.js  —  Shared JS layer for Strategic CRM
   -------------------------------------------------------------
   One object, CRM, that every page uses:
     - state + localStorage persistence (reset to seed data)
     - priority-score engine  (Novelty I)
     - capacity guardrail      (Novelty II)
     - modal + toast helpers
     - theme (dark / light) toggle
     - the sidebar / page chrome
     - small formatting helpers
   Load order on every page:  data.js  ->  app.js  ->  <page>.js
   ============================================================= */

const CRM = (() => {

  const STORAGE_KEY = "strategicCRM.state.v1";
  const THEME_KEY   = "strategicCRM.theme";
  const MAX_ACTIVE  = 3;                       // Novelty II: 3 projects / consultant

  let state = null;

  /* ----------------------- persistence ----------------------- */
  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { state = JSON.parse(raw); return state; } catch (e) { /* fall through */ }
    }
    state = clone(SEED_DATA);
    save();
    return state;
  }
  function save()  { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function reset() { state = clone(SEED_DATA); save(); }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }

  /* ------------------ Novelty I: scoring engine ---------------
     recency weight by days since last contact, then
         score = (deal value / 10000) * weight                   */
  function recencyWeight(days) {
    if (days <= 7)  return 1.00;
    if (days <= 14) return 0.75;
    if (days <= 30) return 0.50;
    return 0.25;
  }
  function health(days) {
    if (days <= 7)  return { key: "hot",   label: "Hot"   };
    if (days <= 14) return { key: "warm",  label: "Warm"  };
    if (days <= 30) return { key: "cool",  label: "Cool"  };
    return             { key: "stale", label: "Stale" };
  }
  function score(lead) {
    return (lead.value / 10000) * recencyWeight(lead.days);
  }

  /* ---------------- Novelty II: capacity guardrail ------------ */
  function activeProjects(consultantId) {
    return state.projects.filter(p => p.consultantId === consultantId && p.status === "active");
  }
  function capacity(consultantId) {
    const used = activeProjects(consultantId).length;
    let status = "available";
    if (used >= MAX_ACTIVE)      status = "full";
    else if (used === MAX_ACTIVE - 1) status = "warning";
    return { used, max: MAX_ACTIVE, free: MAX_ACTIVE - used, status };
  }
  /* The guardrail itself: returns {ok, reason}. UI must respect ok. */
  function canAssign(consultantId) {
    const cap = capacity(consultantId);
    if (cap.status === "full") {
      const c = consultant(consultantId);
      return { ok: false, reason: `${c.name} already has ${cap.used} of ${cap.max} active projects. Mark one completed first.` };
    }
    return { ok: true, reason: "" };
  }

  /* -------------------------- lookups ------------------------- */
  const client     = id => state.clients.find(c => c.id === id);
  const consultant = id => state.consultants.find(c => c.id === id);
  const uid        = p  => p + Math.random().toString(36).slice(2, 8);

  /* ------------------------ formatting ------------------------ */
  function money(n) {                       // Indian grouping, no decimals
    return "₹" + Math.round(Number(n)).toLocaleString("en-IN");
  }
  function moneyShort(n) {                  // compact: 3.4L, 12.0L, 1.2Cr
    n = Number(n);
    if (n >= 1e7) return "₹" + (n / 1e7).toFixed(1) + " Cr";
    if (n >= 1e5) return "₹" + (n / 1e5).toFixed(1) + " L";
    return "₹" + n.toLocaleString("en-IN");
  }
  function dateLabel(iso) {                 // 2026-11-14 -> 14 Nov 2026
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function daysAgo(days) {
    if (days === 0) return "today";
    if (days === 1) return "1 day ago";
    return days + " days ago";
  }

  /* -------------------------- theme --------------------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(THEME_KEY, t);
  }
  function initTheme() {
    applyTheme(localStorage.getItem(THEME_KEY) || "dark");
  }
  function toggleTheme() {
    const now = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(now);
    return now;
  }

  /* -------------------------- toast --------------------------- */
  function toast(message, type = "info") {   // type: info | success | error
    let box = document.getElementById("toast-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "toast-box";
      box.className = "toast-box";
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast toast--" + type;
    el.textContent = message;
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add("is-in"));
    setTimeout(() => {
      el.classList.remove("is-in");
      setTimeout(() => el.remove(), 250);
    }, 3200);
  }

  /* -------------------------- modal --------------------------- */
  function openModal(title, bodyHTML, { onMount } = {}) {
    closeModal();
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.id = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="modal__head">
          <h2 class="modal__title">${title}</h2>
          <button class="modal__close" aria-label="Close">&times;</button>
        </div>
        <div class="modal__body">${bodyHTML}</div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector(".modal__close").onclick = closeModal;
    overlay.addEventListener("mousedown", e => { if (e.target === overlay) closeModal(); });
    document.addEventListener("keydown", escClose);
    if (onMount) onMount(overlay.querySelector(".modal__body"));
  }
  function closeModal() {
    const o = document.getElementById("modal-overlay");
    if (o) o.remove();
    document.removeEventListener("keydown", escClose);
  }
  function escClose(e) { if (e.key === "Escape") closeModal(); }

  /* ---------------------- page chrome ------------------------- */
  const NAV = [
    { page: "dashboard", href: "index.html",     label: "Command Center" },
    { page: "leads",     href: "leads.html",     label: "Lead Pipeline"  },
    { page: "capacity",  href: "capacity.html",  label: "Capacity Board" },
    { page: "client360", href: "client360.html", label: "Client 360"     }
  ];

  function renderShell(activePage) {
    const aside = document.querySelector(".sidebar");
    if (aside) {
      aside.innerHTML = `
        <div class="brand">
          <div class="brand__mark">S</div>
          <div>
            <div class="brand__name">Strategic CRM</div>
            <div class="brand__sub">For small consulting firms</div>
          </div>
        </div>
        <nav class="nav">
          ${NAV.map(n => `
            <a class="nav__link ${n.page === activePage ? "is-active" : ""}" href="${n.href}">
              ${n.label}
            </a>`).join("")}
        </nav>
        <p class="sidebar__note">Demo data is stored in this browser (localStorage).</p>`;
    }

    // top-bar controls (theme toggle + reset) if present
    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      const sync = () =>
        themeBtn.textContent =
          document.documentElement.getAttribute("data-theme") === "dark" ? "Light mode" : "Dark mode";
      sync();
      themeBtn.onclick = () => { toggleTheme(); sync(); };
    }
    const resetBtn = document.getElementById("reset-data");
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm("Reset all demo data to its original state?")) {
          reset();
          toast("Demo data reset.", "success");
          setTimeout(() => location.reload(), 500);
        }
      };
    }
  }

  /* ---- boot: call once at the top of every page script ---- */
  function init(activePage) {
    initTheme();
    load();
    renderShell(activePage);
  }

  return {
    // state
    init, load, save, reset, get state() { return state; },
    MAX_ACTIVE,
    // scoring
    recencyWeight, health, score,
    // capacity
    activeProjects, capacity, canAssign,
    // lookups + utils
    client, consultant, uid,
    money, moneyShort, dateLabel, daysAgo,
    // ui
    toast, openModal, closeModal, toggleTheme
  };
})();
