# DLSU Class Schedule Generator Implementation Plan

> **For agentic workers:** Native execution in-session using TDD (`node --test`) and live visual verification.

**Goal:** Build an offline-ready DLSU Class Schedule Generator matching `dlsu-gpa-calculator`'s Apple HIG Liquid Glass shell, with ArchersHub screenshot OCR + paste text import, DLSU non-blocking overlap detection (`LASARE3`, `SAS3000`, `NSTP`), rounded-bento schedule board with 9 DLSU greens, and PNG/JPEG/PDF/`.ics` exports.

**Architecture:** Clean two-file frontend (`schedule-engine.js` for pure parsing/overlap/layout/ICS logic + `index.html` for Apple HIG Liquid Glass UI, bento schedule grid, and high-res `<canvas>` exporter) served locally by `server.mjs` with native Windows WinRT OCR (`win-ocr.ps1`) and bundled Tesseract.js (`vendor/ocr/`) fallback.

**Tech Stack:** Vanilla HTML/CSS/JS (zero external runtime dependencies), Node.js `http` server + `node:test`, PowerShell WinRT OCR (`win-ocr.ps1`), local Tesseract.js WASM fallback.

**Spec:** `docs/superpowers/specs/2026-12-30-dlsu-class-schedule-design.md`

## Global Constraints
- Apple HIG Two-Layer Liquid Glass: blur strictly on floating topbar and `<dialog>` sheets; opaque grouped surfaces for schedule board, course list, and inspector.
- All 9 user green shades (`#276221`, `#3b8132`, `#46923c`, `#52a447`, `#5bb450`, `#72bf6a`, `#8bca84`, `#acd8a7`, `#cce7c9`) wired into course swatches and semantic accents with `>= 4.5:1` text contrast.
- Inline SF Symbols-style SVG icons throughout (no emojis as UI icons, no eyebrow kickers).
- Works offline via `Open Schedule Generator.cmd` (`http://127.0.0.1:4174/`) and gracefully degrades on `file://`.

## Review Focus
1. Windows Native OCR reading table columns out of order + small-font confusions (`oa:oo` -> `04:00`, `o` -> `0`, `sos` -> `S05`, `G3043` -> `G304B`, `-l` -> `- ]`, `I` -> `|`).
2. Multi-session hybrid courses (e.g., `CCAPDEV` with Friday `G304B` + Tuesday `Online`) staying unified under one course ID and shared color swatch.
3. Non-blocking DLSU overlaps (`LASARE3` + `SAS3000` on Wednesday 2:30-4:15 PM) never triggering red conflicts while real academic overlaps do.
4. Overnight/invalid time ranges (`endMin <= startMin`) or Saturday classes auto-expanding columns and bounds without layout breaks.
5. High-DPR `<canvas>` exports (Landscape 16:10 + Portrait 9:16) and RFC 5545 `.ics` recurrence formatting with clean escaping.

---

### Task 1: Offline Server, Windows Native OCR, and Launcher
- **Files:** `server.mjs`, `win-ocr.ps1`, `Open Schedule Generator.cmd`, `vendor/ocr/*`
- **Verify:** Copy `vendor/ocr/` from `dlsu-gpa-calculator`; confirm `server.mjs` listens on `127.0.0.1:4174` and `/api/ocr` runs `win-ocr.ps1`.

### Task 2: Pure Schedule Engine (`schedule-engine.js`) + TDD Suite (`tests/schedule.test.mjs`)
- **Files:** `schedule-engine.js`, `tests/schedule.test.mjs`
- **Produces (`window.DLSUScheduleEngine` / `module.exports`):**
  - `DLSU_GREENS` (9-shade palette with accessible text/border/subtle pairings)
  - `isDefaultFlexibleCourse({ code, units, type })`
  - `normalizeOcrTimeToken(raw)`, `parseTimeToMinutes(str)`, `formatMinutes(min, use24h)`
  - `parseArchersHubText(text)`
  - `parseArchersHubOcrWords(words, fallbackText)`
  - `analyzeSchedule(courses, options)` -> `{ gridDays, startHour, endHour, placedSessions, hardConflicts, flexibleOverlaps, stats }`
  - `generateIcs(state, options)` -> RFC 5545 `.ics` string
  - `SAMPLE_ARCHERSHUB_COURSES` (matches user's exact 7-course ArchersHub sample)
- **Verify:** `node --test tests/schedule.test.mjs` passes all tests including real Windows OCR output from the user's screenshot.

### Task 3: Apple HIG Liquid Glass UI, Rounded-Bento Board, Import & Export Sheets (`index.html`)
- **Files:** `index.html`
- **Features:**
  - Floating Liquid Glass `.topbar` matching `dlsu-gpa-calculator` (Dark/Light toggle, Import ArchersHub, Export Schedule, Copy Summary, Reset with Undo).
  - Live Rounded-Bento `CLASS SCHEDULE` board (`NAME:`, `CLASS:`, `TIME`, `MONDAY-FRIDAY` + auto `SATURDAY`, hourly rounded cells, 15-min accurate course blocks with Room vs. Online badges and side-by-side overlap lanes, editable `NOTES:`) + Board Theme selector (`Stone Paper`, `Dark OLED`, `Clean Light`) and 12h/24h toggle.
  - Right Inspector Rail: Schedule Health & Conflict Inspector (separating Hard Conflicts vs. Non-blocking DLSU Overlaps) + Enrolled Courses grouped list (color swatch picker, Flexible switch, edit/remove, Add Class modal with multi-session builder, Load Sample).
  - Liquid Glass Import Sheet (`Screenshot OCR` with 2x upscaling + `Ctrl+V` paste + `Paste Text` tab + editable Review list before Replace/Add).
  - Liquid Glass Export Sheet (`<canvas>` high-res PNG/JPEG renderer for Landscape 16:10 + Portrait 9:16 across all 3 themes, Print/PDF, and `.ics` Calendar download).

### Task 4: Full Verification
- Run `node --test tests/schedule.test.mjs`.
- Start `server.mjs`, test `POST /api/ocr` with the user's uploaded ArchersHub screenshot, verify parsed 7 courses / 11 sessions / 0 hard conflicts / 1 non-blocking overlap.
- Inspect rendered desktop & mobile UI and exported PNG visually.
