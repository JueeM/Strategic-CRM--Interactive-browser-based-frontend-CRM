# Strategic-CRM--Interactive-browser-based-frontend-CRM
Strategic CRM turns scattered client, lead and project data into a single visual workspace. It is built with plain HTML5, CSS3, JavaScript (ES6) and Chart.js, runs entirely in the browser on mock data, and needs no server or build step.

Table of Contents
Problem Statement
Features
Novelty Features
Tech Stack
Project Structure
Getting Started
Architecture
Demo Data and Persistence
Scope and Limitations
Future Work
Team
References
Problem Statement

Small consulting firms rarely have the CRM infrastructure larger organisations take for granted. This leads to two recurring problems:

Problem	Consequence	How Strategic CRM addresses it
Information asymmetry	Scattered client and project data, missed follow-ups, incomplete view of each relationship	Client 360 view with linked leads, linked projects and a full interaction timeline
Resource blindness	No live view of consultant workload, leading to overbooking	Capacity Board with slot meters and a guardrail that blocks over-assignment
Features

The application has four screens that share one design system and one JavaScript layer, so an action on one screen is reflected consistently on the others.

Screen	Description
Dashboard (Command Center)	KPIs (clients, open leads, active projects, open pipeline value) and live Chart.js charts: pipeline value by lead status and lead-health mix of open leads
Lead Kanban (Lead Pipeline)	Drag-and-drop board with stages such as New, Contacted, Qualified, Proposal and Won. Cards show deal value, days since last contact, priority score and a colour-coded health badge. Search, filter (by consultant or health) and sort (by score or value)
Capacity Board	Per-consultant slot meters, status (Available / Warning / Full), active projects with end dates, an "assign new project" form and a project timeline strip
Client 360	Client profile (industry, primary contact), counts of linked leads, projects and interactions, a chronological interaction timeline, plus forms to add a client and log an interaction

Cross-cutting capabilities:

Responsive layout that adapts to different screen sizes
Dark and light themes via a theme toggle
State persisted in localStorage so changes survive a refresh
"Reset demo data" control to restore the seeded state
Reusable modals, toast notifications and validated forms
Novelty Features
1. Lead Health Scoring

Every lead gets a live priority score based on deal value and how recently it was contacted:

Priority Score = (Deal Value ÷ 10,000) × Recency Weight
Days since last contact	Recency weight	Health
0 – 7	1.00	Hot
8 – 14	0.75	Warm
15 – 30	0.50	Cool
31+	0.25	Stale

Example: a lead worth ₹8,20,000 last contacted 6 days ago scores 82.0 (Hot); a lead worth ₹2,90,000 last contacted 40 days ago scores 7.3 (Stale).

Scores recalculate live: logging an interaction updates the lead's last-contact date, weight, score and badge.

2. Capacity Guardrail

Each consultant can carry a maximum of three active projects. The rule is enforced in the UI:

Active projects	Status	Behaviour
0 – 1	Available	Assignment proceeds
2	Warning (1 slot left)	Assignment proceeds with a warning
3	Full	Assignment is blocked with a clear error; mark a project completed to free a slot
Tech Stack
Technology	Role
HTML5	Structure of the four screens, forms, boards and modals
CSS3	style.css design system: layout, colour tokens, dark/light themes, responsiveness
JavaScript (ES6)	Shared app.js layer: priority-score engine, capacity guardrail, drag-and-drop, modals, toasts, theme toggle
Chart.js	Dashboard charts
localStorage	Client-side persistence of application state
Project Structure

The project report names the following shared files. Adjust the page names below to match your repository.

.
├── index.html          # Dashboard (Command Center)
├── leads.html          # Lead Kanban (Lead Pipeline)
├── capacity.html       # Capacity Board
├── clients.html        # Client 360
├── style.css           # Shared design system (themes, layout)
├── app.js              # Shared logic: scoring, guardrail, modals, toasts, theme
├── data.js             # Mock seed data (clients, leads, consultants, projects, interactions)
└── README.md
Getting Started

No installation or build is required.

bash
# 1. Clone the repository
git clone <your-repository-url>
cd <repository-folder>

# 2. Open the app
#    Option A: open index.html directly in a modern browser
#    Option B: serve it locally
python3 -m http.server 8000
# then visit http://localhost:8000

Chart.js is used for the Dashboard charts. If it is loaded from a CDN, an internet connection is needed on first load.

To restore the original demo data at any time, use the Reset demo data control in the interface (or clear the site's localStorage in your browser).

Architecture

A layered, frontend-only architecture:

┌─────────────────────────────────────────────────────────┐
│ Presentation   4 HTML screens + style.css + Chart.js     │
├─────────────────────────────────────────────────────────┤
│ Logic          app.js: priority-score engine, capacity   │
│                guardrail, modal/toast helpers, theme     │
├─────────────────────────────────────────────────────────┤
│ Data           data.js (mock seed) + localStorage        │
└─────────────────────────────────────────────────────────┘

Data flow: on page load, seed data from data.js is merged with any state saved in localStorage and the page is rendered. When the user acts (drag a lead, assign a project, log an interaction), app.js updates the in-memory model, recomputes priority scores and capacity statuses, re-renders the affected UI, shows toast or modal feedback, and writes the new state back to localStorage.

Demo Data and Persistence

All figures shown in the app come from illustrative mock data in data.js. They are demonstration values, not measured results. Data is stored only in your browser's localStorage, so it is private to your browser and is not shared between devices.

Scope and Limitations

This repository contains the frontend only. The following are not implemented:

Server-side database or PHP/MySQL backend
Real user authentication
Role-based access
Email reminders
Future Work
Connect a PHP/MySQL backend and real authentication, replacing mock data and localStorage
Role-based views and email reminders for follow-ups and deadlines
Advanced analytics and PDF/CSV export
Team
Name	Roll No.
Juee Mahajan	241ME227
Emerin Grace	241ME122
Manas Jagtap	241ME133
Shrushti	241CH045

Guide: Ms. Shilpa, Department of Information Technology, NITK Surathkal

References
MDN Web Docs: HTML, CSS and JavaScript documentation
Chart.js Documentation
IT252M DBMS Project Report: the team's earlier Strategic CRM project
