# FocusPilot 2027

A mobile-first local-first study planner PWA, redesigned with separate learner and owner-control workspaces.

## Run

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## Routes

Hash-based routes support GitHub Pages: `/#/` student home and `/#/admin` owner workspace. Other views include Learn, Planner, Timer, Insights, Schedule, Projects, Routine and Resources.

## Storage compatibility

Existing IndexedDB database `studyos-2027-local-v1`, object store `store`, key `main` intentionally unchanged, so users upgrading on **the same origin** (even if the URL path changes) keep their data. Rehosting at a different origin creates a separate browser database. Export the old StudyOS backup and restore using Admin > Data & Backup in that case. Never uninstall/clear browser storage without backup.

## Security

The `/admin` screen is organizational separation only; it is **not authenticated**. GitHub Pages cannot securely protect it with frontend-only passwords. To expose a private multi-user service use a backend and server-enforced auth (e.g. Supabase Auth + RLS) after migration. The app has no secure cloud login and no cross-device sync.

## Curriculum fidelity

Seed includes category, subject, chapter names and counts from supplied roadmap. Missing individual subtopics are **not invented**; add them from Admin > Topics. First-day tasks and routine are seeded. Actual progress starts empty.

## Notes

Project should be installed and verified locally before public deployment. Existing GitHub workflow at `.github/workflows/deploy.yml` builds and publishes to GitHub Pages. If the PWA service worker caches an older version, refresh after updating. App uses system date; the Asia/Kolkata configuration is not enforced across travel timezones in this local edition.
