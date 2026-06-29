# 🏫 Campus Accessibility Audit Tool

An interactive platform for reporting, tracking, and visualizing physical accessibility barriers on campus — built with **Vue 3** and **PocketBase**.

---

## 📌 Project Purpose

People with disabilities face barriers like missing ramps, broken elevators, and inaccessible routes. This tool allows anyone on campus to log those issues and helps administrators track and resolve them.

---

## 🧱 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | Vue 3 (Vite) | Fast, modern, component-based UI |
| Backend & Database | PocketBase | Self-hosted, real-time DB + built-in auth |
| Map | Leaflet.js | Lightweight open-source map library |
| State Management | Pinia | Official Vue 3 state manager |

---

## 🗂️ Project Structure

```
campus-accessibility-audit/
├── README.md                   ← You are here
├── index.html                  ← App entry point
├── package.json                ← Dependencies
├── vite.config.js              ← Vite configuration
├── docs/
│   ├── PHASE-1.md              ← Data layer documentation
│   ├── PHASE-2.md              ← Reporting flow (coming soon)
│   ├── PHASE-3.md              ← Map & visualization (coming soon)
│   ├── PHASE-4.md              ← Permissions (coming soon)
│   ├── PHASE-5.md              ← Reports & export (coming soon)
│   ├── PHASE-6.md              ← Testing & audit (coming soon)
│   └── word/                   ← Word document specs per phase
├── pocketbase/
│   └── schema.json             ← PocketBase collection definitions
└── src/
    ├── main.js                 ← App bootstrap
    ├── App.vue                 ← Root component
    ├── lib/
    │   └── pocketbase.js       ← PocketBase client setup
    ├── stores/
    │   └── issues.js           ← Pinia store for issue data
    ├── components/             ← Reusable UI pieces
    └── views/                  ← Full pages
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/PrinceOdein/campus-accessibility-audit-redux.git
cd campus-accessibility-audit-redux
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up PocketBase

Download PocketBase from [pocketbase.io](https://pocketbase.io/docs/) for your OS, then:

```bash
# Place the PocketBase executable in a /pocketbase folder, then run:
./pocketbase serve
```

PocketBase will start at `http://127.0.0.1:8090`

Open `http://127.0.0.1:8090/_/` in your browser to access the Admin UI.
Create your first admin account when prompted.

### 4. Import the database schema

In the PocketBase Admin UI:
- Go to **Settings → Import collections**
- Upload the file at `pocketbase/schema.json`
- This creates all the required tables automatically

### 5. Configure your environment

Create a `.env` file in the root folder:
```env
VITE_POCKETBASE_URL=http://127.0.0.1:8090
```

### 6. Start the app
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 📄 Documentation

Each build phase has its own documentation file in the `/docs` folder.
Start with [PHASE-1.md](./docs/PHASE-1.md).

---

## 🗺️ Build Phases

- [x] **Phase 1** — Project Setup & Data Layer
- [ ] **Phase 2** — Issue Reporting Flow
- [ ] **Phase 3** — Map & List Visualization
- [ ] **Phase 4** — Role-Based Permissions
- [ ] **Phase 5** — Status Management & Summary Report
- [ ] **Phase 6** — Testing & Accessibility Audit
