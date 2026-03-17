# Eventefy Frontend

Frontend application for **Eventefy**, built with **React + Vite**.

## Prerequisites

- Node.js (LTS recommended)
- npm

## Clone the Repository

```bash
git clone https://gitlab.com/moaaadl/eventefy-frontend.git
cd eventefy-frontend
```

## Install Dependencies

```bash
npm install
```

## Run in Development

```bash
npm run dev
```

The app will run on the local URL shown in terminal (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run preview` — Preview production build
- `npm run lint` — Run ESLint checks

## Team Workflow (GitLab)

1. Sync with latest `main`
2. Create a branch:
   ```bash
   git checkout -b [YourName]-dev
   ```
3. Make changes and commit:
   ```bash
   git add .
   git commit -m "type: short description"
   ```
4. Push branch:
   ```bash
   git push -u origin [YourName]-dev
   ```
5. Open a **Merge Request** to `main`
6. Address review comments, then merge

## Project Structure

```text
.
├── public/
├── src/
├── index.html
├── vite.config.js
├── eslint.config.js
└── package.json
```
