# Académie des Métiers Digitaux — El Fida Mers Sultan
### أكاديمية المهن الرقمية - الفداء مرس السلطان

Official bilingual (**FR / AR** with automatic **LTR / RTL** layout switching) web portal for **Académie des Métiers Digitaux — El Fida Mers Sultan**, affiliated with **INDH (Préfecture d'Arrondissements El Fida - Mers Sultan)** and **Fondation Ibdaa**, located at **Arrondissement 20, Hay Kréïkoua, Casablanca**.

---

## Key Features

- **Bilingual FR | AR Interface**: Live language toggle with automatic `dir="rtl"` / `dir="ltr"` switching and typography (`Plus Jakarta Sans` + `Cairo`).
- **3-Column Portal Hub**: Featured campus news, gold-rimmed student/admin login card, and quick launcher for the 6 training tracks.
- **News & Tracks**: Searchable/filterable news with detail modal, plus compact and detailed views for all training tracks (`DEV-01` through `DAT-06`).
- **Student Portal & Admin CMS (`server.ts`)**: Email/password authentication (`scrypt` password hashing + signed tokens), student registration, Q&A box, and a full Admin CMS panel for managing news, tracks, resources, schedules, site info, and admin-only security audit checks.

---

## Running the Express Backend Locally with npm

The project includes a full Node.js + Express backend (`server.ts`) that handles authentication, role-based access control, persistent JSON storage (`data/portal-store.json`), student Q&A, and Admin CMS updates.

### 1. Install Dependencies
*(Requires Node.js 22+ and npm)*

```bash
npm install --legacy-peer-deps
```

### 2. (Optional) Configure Environment Variables
Copy `.env.example` to `.env` if you want to pre-set credentials or a fixed session secret:

```bash
cp .env.example .env
```

- `PORT=3000`
- `ADMIN_EMAIL=elfidaadmin01@gmail.com`
- `ADMIN_PASSWORD=` *(leave blank to set the admin password via the UI on first login, or pre-fill it here)*
- `SESSION_SECRET=` *(32+ random characters so tokens stay valid across server restarts)*

### 3. Start Backend + Frontend Together (Development Mode)

```bash
npm run dev
```

*(Or `npm run server`.)* This runs `tsx server.ts`, starting the Express API (`/api/*`) and serving the Vite React frontend on **`http://localhost:3000`**.

### 4. Or Run Production Build + Backend Server

```bash
npm run build
npm run start:prod
```

*(Cross-platform across Windows, macOS, and Linux. You can also run `NODE_ENV=production npm start`.)*

### 5. Verify Backend Health & Features

- **Health Check:** `http://localhost:3000/api/health` → `{"ok":true,"service":"acad-el-fida-portal"}`
- **Portal Data:** `http://localhost:3000/api/portal`
- **Admin First-Run Setup:** Open `http://localhost:3000`, enter `elfidaadmin01@gmail.com` in the login card to initialize your admin password once (unless `ADMIN_PASSWORD` is already set in `.env`), then access the full **Admin Panel** (News/Events, Tracks, Resources, Timetable, Site Info, Questions moderation, and Admin-only OWASP 2025 security audit tests).
- **Student Accounts & Q&A:** Switch to **Créer un compte stagiaire**, register with an email and password (`scrypt`-hashed in `data/portal-store.json`), browse track resources/timetables, and submit technical questions.

---

## Deploying to GitHub & Making It Live

### Step 1: Push the Repository to GitHub

1. Create a **Public** repository named `ProjetElFida` on GitHub (`https://github.com/new`).
   *(If you use a different repository name, update `base: '/<REPO_NAME>/'` in `vite.config.ts` and the `/ProjetElFida` mount in `server.ts`.)*
2. From your local project folder, run:

```bash
git init -b main
npm install --package-lock-only --legacy-peer-deps
git add .
git commit -m "feat: initial release of Académie El Fida portal"
git remote add origin https://github.com/<YOUR_USERNAME>/ProjetElFida.git
git push -u origin main
```

### Step 2: Deploy Static Showcase via GitHub Pages (Automatic)

This repository includes `.github/workflows/deploy.yml`, which automatically builds and deploys `dist/` on every push to `main`.

1. Open your repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab and wait for **Build and Deploy to GitHub Pages** to show a green checkmark.
4. Your site will be live at:
   `https://<YOUR_USERNAME>.github.io/ProjetElFida/`

> **Static Mode Note**: GitHub Pages serves static files only. All public pages (news, tracks, bilingual FR/AR toggle, campus info) work out of the box. Student/Admin login and CMS editing require the Node.js backend (`server.ts`).

### Step 3 (Optional): Connect Full-Stack Backend for Login & Admin CMS

To enable live authentication and CMS updates on the public internet:

1. Deploy this repository as a **Node.js Web Service** (e.g., on **Render**, **Railway**, or a VPS):
   - **Build Command**: `npm ci --legacy-peer-deps && npm run build`
   - **Start Command**: `NODE_ENV=production npm start`
   - **Health Check Path**: `/api/health`
   - **Environment Variables**:
     - `NODE_ENV=production`
     - `ADMIN_EMAIL=elfidaadmin01@gmail.com`
     - `ADMIN_PASSWORD=<strong-password>`
     - `SESSION_SECRET=<random-32+-char-secret>`
     - `CORS_ORIGIN=https://<YOUR_USERNAME>.github.io` *(only needed if connecting from GitHub Pages)*
2. *(Optional)* To link your GitHub Pages site to that hosted backend, go to **GitHub Repo → Settings → Secrets and variables → Actions → Variables**, add `VITE_API_BASE_URL` = `https://<your-backend-url>`, and re-run the **Actions** workflow.
