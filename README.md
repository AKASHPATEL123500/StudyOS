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

Hash-based routes support GitHub Pages: `/#/` student home and `/#/admin` owner workspace. Views include learning paths, DSA topic lessons, study activity, Planner, Timer, Insights, Schedule, Projects, Routine and Resources.

The DSA path provides Learn, Visualize, Code, Practice and Revision tabs for published lessons. The initial interactive walkthroughs cover pointers, dynamic allocation, array traversal/insert/delete, linear and binary search, prefix sums, two pointers, sliding windows, recursion stacks, bubble sort and linked-list deletion. Progress and problem states use stable local IDs. Practice content is persisted through the existing IndexedDB record and included in compatible JSON backups.

## Storage compatibility

Existing IndexedDB database `studyos-2027-local-v1`, object store `store`, key `main` intentionally unchanged, so users upgrading on **the same origin** (even if the URL path changes) keep their data. Idempotent curriculum migration version 1 adds stable-ID curriculum and lesson records without resetting user topics, notes, progress, sessions, tasks or timetable. Legacy v1 backups are upgraded on restore; backup restore still replaces local data only after confirmation. Curriculum JSON imports preview duplicates and only add missing chapters/topics. Rehosting at a different origin creates a separate browser database. Export the old StudyOS backup before moving origins or clearing browser storage.

## Security

The `/admin` screen is organizational separation only; it is **not authenticated**. GitHub Pages cannot securely protect it with frontend-only passwords. To expose a private multi-user service use a backend and server-enforced auth (e.g. Supabase Auth + RLS) after migration. The app has no secure cloud login and no cross-device sync.

## Curriculum fidelity

SSC CGL, Business & Financial Literacy and DSA in C++ now have named topic checklists. SSC distinguishes syllabus coverage from additional preparation and remains a tracker rather than a lesson library. The first ten DSA topics have structured C++17 lessons with diagrams, dry runs, complexity, common mistakes, practice and deliberately revealed solutions; other DSA curriculum topics show **Lesson being prepared** until reviewed content is published. Their progress remains trackable. Admin includes topic/chapter CRUD, bulk curriculum import, and a structured lesson/practice editor.

## Notes

Study activity is derived only from saved focus-timer sessions; opening the app, routine tasks, meals, cooking and sleep are not counted. Sessions are grouped by their completion date in `Asia/Kolkata`, so a session crossing midnight is credited to the date on which it ends. Rest days are not marked as failures. The heatmap thresholds and optional daily target can be changed in Admin > Study Activity.

Privacy & sharing is opt-in: a learner may choose to share a name/email with the local Admin panel and may separately approve a one-time browser location request. Location is never requested in the background; disabling sharing clears saved coordinates. No IP, device fingerprint, or remote location lookup is collected. Shared details remain in this browser and can appear in exported backups. The app has no accounts or server sync, and `/admin` is not authenticated, so this is not a multi-user privacy boundary.

The learning experience does not compile or execute learner code in the browser. `/admin` is a local-first management interface, not a securely private hosted backend. The existing GitHub Pages PWA and deployment workflow are unchanged.

## Profile and Admin demo

`/#/profile` is a local-device profile: display name, avatar color, daily goal, study milestones, recorded activity and data controls. Location stays optional and one-shot; the user initiates each request and can clear saved coordinates from Privacy & sharing. The app does not reverse-geocode coordinates or send them to a third party. No account exists to delete; clearing local profile data leaves study history intact.

`/#/admin/login` is only a demo navigation screen (any non-empty entry continues); it does not validate credentials, protect `/admin`, or authorize operations. The Admin practice manager edits structured problem JSON while preserving stable IDs; the visualizer Admin page is a preview, with visualizer traces maintained in source. Static GitHub Pages still has no secure authentication.

The DSA practice set and initial visualizers are focused on the reviewed lesson concepts; topics without authored content continue to show an explicit preparing state. No hosted reverse-geocoding, code execution service, or authenticated multi-user profile system was added.
