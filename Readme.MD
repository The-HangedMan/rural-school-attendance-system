# Attendance Terminal — Multi-Department Attendance App

A practice build for **SIH25012 — Automated Attendance System for Rural Schools** (Government of Punjab, Smart Education). Built as a learning exercise using a past-year SIH problem statement, ahead of a future SIH attempt.

## What it does

A fully editable, multi-department attendance system:

- **Departments → Years → Sections → Students** — a real institution's structure, not a fixed one. Comes pre-loaded with a BTECH department (Year 1, Sections A/B, branches CSE/CE/EE/ME) from an actual class list, plus empty MBA/BBA/BCA departments ready to be filled in.
- **Manage tab** — add, rename, or delete departments, years, sections, branches, and students, all from the app itself. No code editing needed to reconfigure it for a different institute.
- **Daily register** — mark each student Present, Absent, or Medical Leave for the selected Department/Year/Section/date
- **Search & bulk actions** — filter by name/roll number; mark everyone present in one click, or fill in the rest as absent, with Undo
- **Directory** — full roster grouped by branch (if the department uses them), with a branch-strength chart
- **At Risk view** — flags students whose attendance falls below a chosen threshold (default 75%), calculated from saved history
- **Per-student trend** — click any name to see their day-by-day attendance record
- **History** — every saved day's register for the current department/year, browsable and expandable
- **CSV export & import** — download any register as a `.csv` (includes Department/Year/Section), or re-upload one
- **Dark mode**, keyboard shortcuts (`P` / `A` / `M` to mark, `?` for help), and installable offline support (PWA)

## Tech stack

Plain **HTML, CSS, and JavaScript** — no frameworks, no build step, no backend. All data (institute structure and attendance records) lives in the browser's `localStorage`, scoped per device.

| File | Purpose |
|---|---|
| `project.html` | Page structure |
| `project.css` | All styling |
| `project.js` | App logic |
| `app-data.js` | Default seed data + the data-access layer (departments/years/sections/students, storage, migration) |
| `manifest.json` / `sw.js` / `icon.svg` | PWA support (installable, offline) |

## Running it locally

1. Put all files in one folder.
2. Open the folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `project.html` → **Open with Live Server**.

Opening the file directly (double-click) will mostly work, but the installable/offline (PWA) feature requires it to be served over `http://`, which Live Server provides.

If you edit files and changes don't seem to appear, do a hard cache clear once (`Ctrl+Shift+Delete` → "Cached images and files" → Clear) — the service worker caches files for offline use and can hold onto old versions during active development.

## Setting it up for your own institute

Open the **Manage** tab:
1. Set your institute name.
2. Add/rename/delete departments (e.g. add "MCA").
3. Click into a department to add years and branches (branches are optional — leave empty if that department doesn't need them).
4. Click into a year to add sections.
5. Click into a section to add students (roll number, name, and branch if applicable).

Everything you add is saved immediately and persists across sessions on that device.

## Known limitations (by design, for a learning prototype)

- **Data is local to one device/browser.** There's no shared backend, so a register saved on one computer isn't visible on another. A real deployment would need a database (e.g. Firebase) so data syncs across devices and departments share one source of truth.
- **No authentication.** Anyone with the app open can edit any department's data or mark any register. A real version would need role-based login (e.g. a department admin vs. a class teacher).
- **No bulk student import for new departments yet** — students are added one at a time via the Manage tab. Re-using the existing CSV import for this would be a natural next step.

These are intentionally left as **future scope** — the goal of this build was to learn the AI-assisted build workflow end-to-end, not to ship a production system.

## Attribution

Built as a guided practice project, using Claude to scaffold, iterate, and explain each stage of the build.