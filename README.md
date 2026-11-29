# Strategic CRM — Interactive Frontend

A frontend-only CRM for small consulting firms. **HTML5 · CSS3 · JavaScript (ES6) · Chart.js**, with demo data persisted in `localStorage`.

## How to run
Open **`index.html`** in a browser. That's it — no build step, no server.
(Chart.js and the fonts load from a CDN, so keep the machine online for the dashboard charts and serif headings; everything else works offline.)

Navigate between the four pages using the left sidebar.

## File map

Each page has its **own HTML, CSS and JS** file. Three files are shared by all pages.

| File | Role |
|------|------|
| `style.css` | **Shared** design system — colours, fonts, sidebar, buttons, badges, modal, toast, light/dark theme |
| `data.js`   | **Shared** seed/mock data (consultants, clients, leads, projects, interactions) |
| `app.js`    | **Shared** JS layer — state + localStorage, priority-score engine, capacity guardrail, modal + toast helpers, theme toggle, sidebar |
| `index.html` · `dashboard.css` · `dashboard.js` | **Page 1 – Command Center:** KPIs + three Chart.js charts |
| `leads.html` · `leads.css` · `leads.js` | **Page 2 – Lead Pipeline:** drag-and-drop Kanban, live health badges, instant recalculation (*Novelty I*) |
| `capacity.html` · `capacity.css` · `capacity.js` | **Page 3 – Capacity Board:** 3-slot guardrail, blocked assignment, timeline strip (*Novelty II*) |
| `client360.html` · `client360.css` · `client360.js` | **Page 4 – Client 360:** profile, projects/leads, validated interaction timeline |

## The two novelties, in code

**Lead health scoring** (`app.js`):
```
recencyWeight(days):  0–7 → 1.00 (Hot) · 8–14 → 0.75 (Warm) · 15–30 → 0.50 (Cool) · 31+ → 0.25 (Stale)
score(lead) = (lead.value / 10000) × recencyWeight(lead.days)
```
On the pipeline, "Log contact today" sets `days = 0`, so the score and badge recalculate instantly.

**Capacity guardrail** (`app.js → canAssign`): every consultant is capped at `MAX_ACTIVE = 3`
active projects. The assign form shows a live block message and disables the button for a full
consultant, and the check runs again on submit so a fourth project can never be saved.

## Reset
"Reset demo data" (Command Center / Client 360) clears the browser copy and restores everything from `data.js`.
