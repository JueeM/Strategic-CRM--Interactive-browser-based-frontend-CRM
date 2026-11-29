/* =============================================================
   data.js  —  Mock / seed data for Strategic CRM
   -------------------------------------------------------------
   Single source of truth the app starts with. On first load it
   is copied into localStorage; after that the browser copy is
   used so edits survive a refresh. "Reset demo data" restores
   everything from this file.
   ============================================================= */

const SEED_DATA = {

  /* ---- Consultants (5, each capped at 3 active projects) ---- */
  consultants: [
    { id: "c1", name: "Priya Iyer",         role: "Strategy"   },
    { id: "c2", name: "Rohan Kulkarni",     role: "Operations" },
    { id: "c3", name: "Aditya Bhatt",       role: "Technology" },
    { id: "c4", name: "Kavitha Shivakumar", role: "Finance"    },
    { id: "c5", name: "Neha Sharma",        role: "Marketing"  }
  ],

  /* ---- Clients ---- */
  clients: [
    { id: "cl_lumen",      name: "Lumen EdTech",        industry: "Education",     contact: "Ravi Menon",     email: "ravi@lumenedtech.in",     phone: "+91 98450 11223" },
    { id: "cl_sahyadri",   name: "Sahyadri Foods",      industry: "FMCG",          contact: "Anita Kulkarni", email: "anita@sahyadrifoods.in",  phone: "+91 98220 44556" },
    { id: "cl_orchid",     name: "Orchid Retail Group", industry: "Retail",        contact: "Sameer Rao",     email: "sameer@orchidretail.in",  phone: "+91 98860 77889" },
    { id: "cl_northwind",  name: "Northwind Logistics", industry: "Logistics",     contact: "Deepak Nair",    email: "deepak@northwind.in",     phone: "+91 98451 99002" },
    { id: "cl_bluepeak",   name: "Bluepeak Health",     industry: "Healthcare",    contact: "Dr. Meera Shah", email: "meera@bluepeakhealth.in", phone: "+91 98201 33445" },
    { id: "cl_greenfield", name: "Greenfield Energy",   industry: "Energy",        contact: "Arjun Pillai",   email: "arjun@greenfield.in",     phone: "+91 97400 55667" },
    { id: "cl_coastline",  name: "Coastline Fintech",   industry: "Finance",       contact: "Nisha Verma",    email: "nisha@coastlinefin.in",   phone: "+91 98847 22110" },
    { id: "cl_kaveri",     name: "Kaveri Textiles",     industry: "Manufacturing", contact: "Suresh Gowda",   email: "suresh@kaveritex.in",     phone: "+91 98863 66778" }
  ],

  /* ---- Leads ----
     "days" = days since last contact. Drives the recency weight,
     the health badge and (with value) the priority score:
         score = (value / 10000) * recencyWeight(days)           */
  leads: [
    { id: "l1",  title: "Learning platform go-to-market", clientId: "cl_lumen",      consultantId: "c1", value: 340000, days: 2,  stage: "New"       },
    { id: "l2",  title: "Cold-chain cost optimisation",   clientId: "cl_sahyadri",   consultantId: "c2", value: 290000, days: 40, stage: "New"       },
    { id: "l3",  title: "CRM rollout assessment",         clientId: "cl_orchid",     consultantId: "c3", value: 410000, days: 5,  stage: "New"       },
    { id: "l4",  title: "Omnichannel growth plan",        clientId: "cl_orchid",     consultantId: "c5", value: 610000, days: 20, stage: "Contacted" },
    { id: "l5",  title: "Warehouse automation pilot",     clientId: "cl_northwind",  consultantId: "c2", value: 520000, days: 35, stage: "Contacted" },
    { id: "l6",  title: "Treasury automation study",      clientId: "cl_coastline",  consultantId: "c4", value: 660000, days: 18, stage: "Contacted" },
    { id: "l7",  title: "Patient portal roadmap",         clientId: "cl_bluepeak",   consultantId: "c3", value: 820000, days: 6,  stage: "Qualified" },
    { id: "l8",  title: "Renewables market entry study",  clientId: "cl_greenfield", consultantId: "c1", value: 720000, days: 25, stage: "Qualified" },
    { id: "l9",  title: "Brand repositioning sprint",     clientId: "cl_lumen",      consultantId: "c5", value: 230000, days: 30, stage: "Qualified" },
    { id: "l10", title: "Risk framework for lending",     clientId: "cl_coastline",  consultantId: "c4", value: 950000, days: 9,  stage: "Proposal"  },
    { id: "l11", title: "Supply chain strategy review",   clientId: "cl_northwind",  consultantId: "c2", value: 450000, days: 3,  stage: "Proposal"  },
    { id: "l12", title: "Factory lean operations audit",  clientId: "cl_kaveri",     consultantId: "c2", value: 380000, days: 12, stage: "Proposal"  }
  ],

  /* ---- Projects ----
     status: "active" | "on-hold" | "completed".
     Only "active" projects count toward the 3-slot cap.
     Active counts: c1=0, c2=3 (FULL), c3=2, c4=1, c5=0  ->  6 of 15 used, 9 free */
  projects: [
    { id: "p1", name: "Lean operations audit, phase 1", clientId: "cl_kaveri",     consultantId: "c2", start: "2026-05-26", end: "2026-11-14", status: "active"    },
    { id: "p2", name: "Cold-chain baseline study",      clientId: "cl_sahyadri",   consultantId: "c2", start: "2026-06-01", end: "2026-11-29", status: "active"    },
    { id: "p3", name: "Warehouse automation pilot",     clientId: "cl_northwind",  consultantId: "c2", start: "2026-07-01", end: "2026-12-14", status: "active"    },
    { id: "p4", name: "Digital banking UX revamp",      clientId: "cl_coastline",  consultantId: "c3", start: "2026-06-10", end: "2026-12-05", status: "active"    },
    { id: "p5", name: "Patient data platform",          clientId: "cl_bluepeak",   consultantId: "c3", start: "2026-08-01", end: "2027-01-20", status: "active"    },
    { id: "p6", name: "Store network profitability",    clientId: "cl_orchid",     consultantId: "c4", start: "2026-09-01", end: "2026-12-30", status: "active"    },
    { id: "p7", name: "Renewables feasibility",         clientId: "cl_greenfield", consultantId: "c1", start: "2026-03-01", end: "2026-05-30", status: "completed" },
    { id: "p8", name: "GTM content system",             clientId: "cl_lumen",      consultantId: "c5", start: "2026-07-15", end: "2026-10-01", status: "on-hold"   }
  ],

  /* ---- Interaction timeline (Client 360) ---- */
  interactions: [
    { id: "i1",  clientId: "cl_lumen",      consultantId: "c1", date: "2026-10-25", type: "Call",     note: "Reviewed go-to-market timeline and pricing tiers." },
    { id: "i2",  clientId: "cl_lumen",      consultantId: "c5", date: "2026-10-12", type: "Email",    note: "Shared brand positioning options for feedback." },
    { id: "i3",  clientId: "cl_lumen",      consultantId: "c1", date: "2026-09-28", type: "Meeting",  note: "Kick-off with founder on platform launch scope." },
    { id: "i4",  clientId: "cl_bluepeak",   consultantId: "c3", date: "2026-10-21", type: "Meeting",  note: "Walked through patient portal roadmap milestones." },
    { id: "i5",  clientId: "cl_bluepeak",   consultantId: "c3", date: "2026-10-02", type: "Proposal", note: "Sent phase-1 proposal for the data platform." },
    { id: "i6",  clientId: "cl_northwind",  consultantId: "c2", date: "2026-10-24", type: "Call",     note: "Status check on warehouse automation pilot." },
    { id: "i7",  clientId: "cl_northwind",  consultantId: "c2", date: "2026-10-05", type: "Note",     note: "Client asked for a supply-chain strategy review quote." },
    { id: "i8",  clientId: "cl_coastline",  consultantId: "c4", date: "2026-10-18", type: "Meeting",  note: "Discussed lending risk framework requirements." },
    { id: "i9",  clientId: "cl_sahyadri",   consultantId: "c2", date: "2026-09-16", type: "Email",    note: "Follow-up on cold-chain optimisation; awaiting reply." },
    { id: "i10", clientId: "cl_orchid",     consultantId: "c5", date: "2026-10-07", type: "Call",     note: "Explored omnichannel growth priorities for FY27." },
    { id: "i11", clientId: "cl_greenfield", consultantId: "c1", date: "2026-10-01", type: "Note",     note: "Renewables market entry study added to the roadmap." },
    { id: "i12", clientId: "cl_kaveri",     consultantId: "c2", date: "2026-10-15", type: "Meeting",  note: "Factory lean audit interim findings presented." }
  ]
};
