(function() {

/* dashboard.js — Command Center*/
  /* KPI tiles, "hottest leads" table, and three Chart.js charts.   */

CRM.init("dashboard");

const S = CRM.state;

/* -------- read theme colours so charts match the UI -------- */
function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}
const COL = {
  accent: cssVar("--accent", "#f0b429"),
  text:   cssVar("--text-dim", "#c2cfe4"),
  grid:   cssVar("--border", "rgba(255,255,255,.09)"),
  hot:    cssVar("--hot", "#ef5c5c"),
  warm:   cssVar("--warm", "#f0b429"),
  cool:   cssVar("--cool", "#4aa3f0"),
  stale:  cssVar("--stale", "#8aa0bd"),
  ok:     cssVar("--ok", "#2ecc8f")
};

/* --------------------------- KPIs --------------------------- */
const totalValue  = S.leads.reduce((s, l) => s + l.value, 0);
const hotLeads    = S.leads.filter(l => CRM.health(l.days).key === "hot").length;
const activeProj  = S.projects.filter(p => p.status === "active").length;
const totalSlots  = S.consultants.length * CRM.MAX_ACTIVE;
const freeSlots   = totalSlots - activeProj;
const fullPeople  = S.consultants.filter(c => CRM.capacity(c.id).status === "full").length;

const kpis = [
  { label: "Open leads",        value: S.leads.length,              foot: `${hotLeads} are hot right now`,       accent: false },
  { label: "Pipeline value",    value: CRM.moneyShort(totalValue),  foot: "across all stages",                    accent: true  },
  { label: "Hot leads",         value: hotLeads,                    foot: "contacted in the last 7 days",         accent: false },
  { label: "Active projects",   value: activeProj,                  foot: `${S.consultants.length} consultants`,  accent: false },
  { label: "Free slots",        value: freeSlots,                   foot: `${fullPeople} consultant(s) full`,     accent: false }
];

document.getElementById("kpis").innerHTML = kpis.map(k => `
  <div class="kpi ${k.accent ? "kpi--accent" : ""}">
    <div class="kpi__label">${k.label}</div>
    <div class="kpi__value">${k.value}</div>
    <div class="kpi__foot">${k.foot}</div>
  </div>`).join("");

/* ----------------------- top leads table ------------------- */
const top = [...S.leads].sort((a, b) => CRM.score(b) - CRM.score(a)).slice(0, 6);
document.getElementById("topLeads").innerHTML = `
  <thead>
    <tr><th>Lead</th><th>Client</th><th>Value</th><th>Last contact</th><th>Health</th><th>Score</th></tr>
  </thead>
  <tbody>
    ${top.map(l => {
      const h = CRM.health(l.days);
      return `<tr>
        <td style="color:var(--text)">${l.title}</td>
        <td>${CRM.client(l.clientId).name}</td>
        <td>${CRM.money(l.value)}</td>
        <td>${CRM.daysAgo(l.days)}</td>
        <td><span class="badge badge--${h.key}"><span class="dot"></span>${h.label}</span></td>
        <td class="lead-score">${CRM.score(l).toFixed(1)}</td>
      </tr>`;
    }).join("")}
  </tbody>`;

/* --------------------------- charts ------------------------- */
Chart.defaults.color = COL.text;
Chart.defaults.font.family = "Inter, system-ui, sans-serif";

/* leads by stage */
const stages = ["New", "Contacted", "Qualified", "Proposal"];
new Chart(document.getElementById("chartStage"), {
  type: "bar",
  data: {
    labels: stages,
    datasets: [{
      label: "Leads",
      data: stages.map(s => S.leads.filter(l => l.stage === s).length),
      backgroundColor: COL.accent,
      borderRadius: 6,
      maxBarThickness: 46
    }]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: COL.grid } }
    }
  }
});

/* lead health mix (doughnut) */
const healthBuckets = ["hot", "warm", "cool", "stale"];
new Chart(document.getElementById("chartHealth"), {
  type: "doughnut",
  data: {
    labels: ["Hot", "Warm", "Cool", "Stale"],
    datasets: [{
      data: healthBuckets.map(k => S.leads.filter(l => CRM.health(l.days).key === k).length),
      backgroundColor: [COL.hot, COL.warm, COL.cool, COL.stale],
      borderColor: cssVar("--surface", "#15284a"),
      borderWidth: 3
    }]
  },
  options: {
    responsive: true, maintainAspectRatio: false, cutout: "62%",
    plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 14 } } }
  }
});

/* active slots per consultant (used vs free, stacked) */
new Chart(document.getElementById("chartCapacity"), {
  type: "bar",
  data: {
    labels: S.consultants.map(c => c.name.split(" ")[0]),
    datasets: [
      { label: "Used", data: S.consultants.map(c => CRM.capacity(c.id).used),
        backgroundColor: COL.accent, borderRadius: 5, maxBarThickness: 40 },
      { label: "Free", data: S.consultants.map(c => CRM.capacity(c.id).free),
        backgroundColor: COL.grid, borderRadius: 5, maxBarThickness: 40 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 14 } } },
    scales: {
      x: { stacked: true, grid: { display: false } },
      y: { stacked: true, beginAtZero: true, max: CRM.MAX_ACTIVE, ticks: { stepSize: 1 }, grid: { color: COL.grid } }
    }
  }
});

})();