# Changelog

Version history for the DLSU Class Schedule Generator.

## v1.1.0 (2026-12-31)

- Added Progressive Web App (PWA) support (`manifest.webmanifest`, `sw.js`, and SVG/PNG app icons) so the GitHub Pages site installs as an offline desktop or mobile app via the browser's address bar or Share menu and caches the offline OCR bundle.
- Added a zero-dependency Windows PowerShell local server (`local-server.ps1`) with in-process Windows Native OCR (`POST /api/ocr`) so local Windows users no longer need Node.js installed.
- Upgraded `Open Schedule Generator.cmd` to auto-create a Desktop shortcut on first launch and switch automatically between Node.js (`server.mjs`) and built-in Windows PowerShell (`local-server.ps1`).
- Added `Launch Schedule Generator.command` for macOS and Linux launching, rewrote `README.md` with a plain-English step-by-step installation guide and FAQ for non-programmers, and published `DLSU-Class-Schedule-v1.1.0.zip`.

## v1.0.0 (2026-12-31)

- Initial release of the DLSU Class Schedule Generator in an Apple HIG Two-Layer Liquid Glass shell (Dark OLED default + Light mode toggle, SF Symbols SVG icons, opaque grouped cards) matching `dlsu-gpa-calculator`.
- Built the rounded-bento `CLASS SCHEDULE` board with inline-editable `NAME:`, `CLASS:`, and `NOTES:` cells, auto-fit Monday to Friday columns (auto-adding Saturday when needed), auto-fit hourly grid with exact 15-minute block placement, 12h/24h time format toggle, and three selectable board themes (**Stone Paper**, **Dark OLED**, **Clean Light**).
- Added smart DLSU conflict detection that distinguishes blocking academic conflicts from non-blocking formation and seminar overlaps (`LASARE*`, `SAS*`, `NSTP*`, and 0-unit Seminar/Workshop courses), rendering concurrent blocks cleanly side by side with a per-course Flexible toggle.
- Added 100% local ArchersHub Registered Courses import via Screenshot OCR (2x upscaled Windows Native OCR with spatial bounding-box row-band reconstruction via `server.mjs` + `win-ocr.ps1`, plus bundled offline Tesseract.js fallback in `vendor/ocr/`) and Copy-Paste Text parsing, backed by an editable review list.
- Added distinct multi-color auto-assignment on import and class creation, with 9 DLSU greens (`#276221` through `#cce7c9`), 12 curated color presets, and a custom hex color picker with automatic WCAG AA contrast ink.
- Added high-resolution HTML5 canvas PNG/JPEG export (Landscape 16:10 reference layout and Portrait 9:16 phone wallpaper), Print/PDF mode, `.ics` calendar export, plain-text summary copy, local persistence with Undo, and 11 unit and integrity tests.
