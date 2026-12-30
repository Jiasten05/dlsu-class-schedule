# DLSU Class Schedule Generator Design Spec

Date: 2026-12-30
Location: `C:\Users\justi\.gemini\antigravity\scratch\dlsu-class-schedule`

## Intent

Give DLSU students a fast, offline-first class schedule builder that feels like a sibling app to `dlsu-gpa-calculator`, accepts ArchersHub Registered Courses via screenshot OCR, pasted text, or manual entry, understands DLSU seminar overlaps (`LASARE3`, `SAS3000`, `NSTP`), and renders a clean rounded-bento timetable ready for image, PDF, and calendar export.

## Goals, Non-Goals, and Anti-Goals

**Goals**
- Match the Apple HIG Two-Layer Liquid Glass shell and offline server/OCR ergonomics of `dlsu-gpa-calculator`.
- Parse ArchersHub Registered Courses screenshots accurately using 2x upscaled Windows Native OCR bounding boxes (row-band spatial grouping) with local Tesseract.js fallback, plus direct copy-paste text parsing.
- Distinguish hard academic conflicts from non-blocking DLSU formation/seminar overlaps (`LASARE*`, `SAS*`, `NSTP*`, 0-unit Seminar/Workshop courses, or manually marked Flexible courses).
- Render the schedule in the uploaded rounded-bento `CLASS SCHEDULE` format (`NAME:`, `CLASS:`, `TIME`, weekday columns, `NOTES:`) colored with the user's 9-shade DLSU green palette (`#276221` through `#cce7c9`) across three selectable board themes: Stone Paper, Dark OLED, and Clean Light.
- Export high-resolution PNG/JPEG (Landscape 16:10 reference layout and Portrait 9:16 phone wallpaper), clean printable PDF, and `.ics` calendar files.

**Non-Goals**
- Live scraping or logging into ArchersHub / My.LaSalle directly.
- Automatic schedule optimization or multi-section course permutation search across DLSU Course Offerings.

**Anti-Goals**
- Flagging `LASARE3` and `SAS3000` (or similar 0-unit formation seminars) as blocking red conflicts.
- Applying frosted glass blur to content cards, course rows, or printable sheets.
- Breaking offline use or requiring cloud OCR API keys.

## Approaches Considered

1. **Offline-First Single HTML + Local Node OCR Server (Selected):** Mirrors `dlsu-gpa-calculator` (`index.html`, `server.mjs`, `win-ocr.ps1`, `vendor/ocr/`, `Open Schedule Generator.cmd`). Gives instant native Windows WinRT OCR with word coordinates, zero build tooling, and full offline reliability.
2. **React/Vite SPA:** Adds a build step and `node_modules` overhead without improving the offline double-click launcher experience.
3. **Browser-Only Single HTML (No Node Server):** Drops Windows Native OCR; browsers also block local WASM files over `file://`, forcing CDN downloads for Tesseract.js.

Approach 1 was chosen to match `dlsu-gpa-calculator` directly and support fast, reliable offline screenshot OCR.

## Functional Architecture

### 1. Data Model & Persistence
- Stored in `localStorage` under `dlsu-class-schedule:v1` (theme under `dlsu-class-schedule:theme`, board preferences under `dlsu-class-schedule:prefs`).
- `ScheduleState`:
  - `studentName` (maps to `NAME:` cell on the bento header)
  - `classLabel` (maps to `CLASS:` cell, e.g. `Term 2, AY 2026-2027` or `BSIT / ID 124`)
  - `notes` (maps to editable `NOTES:` bento box at bottom)
  - `courses[]`: `{ id, code, title, type, units, section, colorIndex (0..8), flexible (boolean), sessions: [{ id, day, startMin, endMin, room, isOnline }] }`

### 2. DLSU Non-Blocking Overlap & Conflict Engine
- Auto-sets `flexible = true` when a course matches any DLSU non-blocking rule:
  - Course code prefix: `LASARE`, `SAS`, `NSTP` (e.g. `LASARE1/2/3`, `SAS1000/2000/3000`, `NSTP101/NSTP-C/NSTP-R`)
  - `units === 0` AND type includes `Seminar` or `Workshop`
  - Users can override `flexible` per course at any time via a switch in the course inspector or edit sheet.
- Overlap classification between two sessions `A` and `B` on the same day (`A.startMin < B.endMin && B.startMin < A.endMin`):
  - **Hard Conflict (`severity: 'conflict'`):** Both courses have `flexible === false`. Highlighted with red warning icon + conflict border on the grid and listed in the top Conflict Alert card with exact day/time overlap.
  - **Non-blocking DLSU Overlap (`severity: 'flexible'`):** At least one course has `flexible === true`. Rendered cleanly side by side in split sub-columns with a calm "Seminar / Flexible" pill, listed under Non-blocking Overlaps (informational, zero red warning).
- Layout algorithm: Interval graph column packing per day assigns `(laneIndex, laneCount)` to overlapping clusters so 2 or 3 concurrent blocks share width evenly without covering each other.

### 3. ArchersHub Import Engine (OCR + Copy-Paste Text)
- **Screenshot OCR (`POST /api/ocr` + Tesseract fallback):**
  - Preprocesses uploaded/pasted image on an offscreen `<canvas>` (2x upscale for images `<= 2000px` wide) so small 11px ArchersHub table numerals (`04:00`, `G304B`, `S05`, `0`) become crisp 22px+ glyphs.
  - Windows Native OCR returns `words` with `{ text, bbox: { x0, y0, x1, y1 } }`.
  - Spatial row-band parser locates DLSU course codes in the left column (e.g. `/^[A-Z]{4,7}\d{0,4}$/` like `CCAPDEV`, `CCDSTRU`, `LASARE3`, `LCLSTWO`, `SAS3000`), computes vertical row bands midway between consecutive code Y-centers, and reconstructs each row in left-to-right reading order across wrapped lines.
  - Time & token normalizer repairs common OCR confusions (`oa:oo` -> `04:00`, `O`/`o` -> `0` in time/units, `I` between brackets -> `|`, `-l` -> `- ]`, `sos` -> `S05`).
- **Copy-Paste Text Parser:**
  - Handles tab-separated rows copied straight from ArchersHub, multi-line pasted blocks, and shorthand DLSU formats (`MW 11:00-12:30 G204`, `[ FRIDAY - 02:30 PM - 04:00 PM - Room Name : G304B - ] | [ TUESDAY - 12:45 PM - 02:15 PM - Room Name : Online - ]`).
- **Review Before Import:** Both modes populate an editable draft list inside the Liquid Glass Import sheet showing Course Code, Units, Section, Flexible status, and parsed meeting slots before clicking **Replace Schedule** or **Add to Schedule**.

### 4. Rounded-Bento Schedule Board & Auto-Fit Grid
- Mirrors the uploaded reference image structure:
  - Top row: `CLASS SCHEDULE` display cell (left), `NAME:` cell, `CLASS:` cell (right), each with crisp rounded corners (`16px` radius) and continuous outline borders.
  - Day header row: `TIME` + `MONDAY` through `FRIDAY` (auto-adds `SATURDAY` whenever any session meets on Saturday, or when user toggles Saturday on).
  - Time rows: Hourly rounded cells auto-fitted to `[earliestFloorHour, latestCeilHour]` (defaulting to `08:00–17:00` when empty, or covering e.g. `07:00–17:00` for a 7:30 AM–4:15 PM term). Course blocks overlay the day columns with exact 15-minute vertical positioning (`(startMin - gridStartMin) / 60 * rowHeight`).
  - Block content: Course Code (bold), Section pill, exact formatted time range, and distinct **Room pill (`G304B`)** vs. **Online badge** (with globe/wifi SVG icon and subtle dashed inner border so hybrid courses like `CCAPDEV` and `ISSTRMA` are scannable at a glance).
  - Bottom row: Full-width rounded `NOTES:` cell (editable textarea synced to state and rendered in exports).

### 5. Exports (PNG/JPEG, Print/PDF, `.ics`)
- **Canvas Exporter (`Export Schedule` modal):**
  - Renders crisp 2x/3x resolution rounded-bento artwork directly on `<canvas>` in the chosen board theme (**Stone Paper**, **Dark OLED**, **Clean Light**).
  - Supports **Landscape (16:10 — 2400×1500)** matching the uploaded reference template and **Portrait (9:16 — 1290×2292)** sized for phone lockscreens/wallpapers.
  - One-click **Download PNG**, **Download JPEG**, and **Print / Save PDF**.
- **Calendar `.ics` Export:**
  - Generates RFC 5545 `VCALENDAR` with weekly `RRULE:FREQ=WEEKLY;BYDAY=...;UNTIL=...` events (user-configurable term start and end dates, default 14-week DLSU term), room location or `Online`, course title/section in description, and optional exclusion of flexible seminars.

## Verification Plan
- Automated Node unit tests (`node --test tests/schedule.test.mjs`) testing:
  1. ArchersHub copied-text parsing (all 7 courses and 11 sessions from the uploaded sample).
  2. Real Windows Native OCR JSON output from the uploaded screenshot (spatial row-band grouping + OCR error repair).
  3. DLSU conflict vs. non-blocking overlap classification (`LASARE3` + `SAS3000` non-blocking vs. real overlapping academic courses blocking).
  4. Multi-overlap lane packing and auto-fit day/hour range calculations.
  5. RFC 5545 `.ics` file generation.
- Live server verification (`server.mjs` + `/api/ocr` tested against the uploaded screenshot) and rendered UI inspection across Dark/Light app modes, all 3 board themes, desktop and mobile viewports.
