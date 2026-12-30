# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Self-contained `index.html` with inline CSS and vanilla JavaScript, served locally by `server.mjs` with offline Windows Native OCR (`win-ocr.ps1`) and bundled Tesseract.js (`vendor/ocr/`) fallback. Zero external runtime network requests required.

## Users

De La Salle University (DLSU) undergraduate students building, checking, and exporting their weekly class schedule from ArchersHub or manual enrollment drafts.

## Product Purpose

Turn ArchersHub registered courses (via screenshot OCR, copied text, or manual entry) into a clean, conflict-checked DLSU weekly schedule styled after a rounded-bento timetable template, ready to export as an image, PDF, or calendar file.

## Positioning

An offline-ready companion to the user's DLSU Term GPA Calculator, built around DLSU scheduling realities: mixed On-Campus and Online sessions per course, 15-minute ArchersHub time slots, and non-blocking overlaps for 0-unit Lasallian formation and Student Affairs seminars (`LASARE1-3`, `SAS1000-3000`, `NSTP`).

## Capabilities and Constraints

- Manual course creation and editing with multiple meeting slots per course (day, start/end time, room or Online flag, course color swatch, and Flexible/Non-blocking toggle).
- Smart DLSU overlap engine: separates real blocking conflicts (red alert) from non-blocking seminar/formation overlaps (`LASARE`, `SAS`, `NSTP`, 0-unit Seminar/Workshop courses, or manually marked Flexible courses), rendering overlapping blocks cleanly side by side.
- ArchersHub Registered Courses import via two offline paths: Screenshot OCR (drag/drop, browse, or `Ctrl+V` paste using Windows Native OCR bounding boxes + local Tesseract fallback) and Copy-Paste Text parsing, with an editable review table before importing.
- Rounded-bento `CLASS SCHEDULE` board with editable `NAME`, `CLASS` / Term, and `NOTES` boxes, auto-fit Mon-Fri (auto-adding Saturday if needed), auto-fit hourly rows with 15-minute accurate block placement, 12h/24h time format toggle, and selectable board themes (Stone Paper, Dark OLED, Clean Light).
- High-resolution `<canvas>` PNG and JPEG export (Landscape 16:10 reference layout and Portrait 9:16 phone wallpaper), clean `@media print` PDF output, and `.ics` export for Apple Calendar and Google Calendar.
- Local persistence via `localStorage` with undoable reset.

## Brand Commitments

- App shell follows Apple Human Interface Guidelines (Two-Layer Liquid Glass Dark/Light system, SF Pro system stack, SF Symbols SVG icons) matching the sibling `dlsu-gpa-calculator`.
- Color system derives from the user's 9-shade DLSU green palette (`#276221`, `#3b8132`, `#46923c`, `#52a447`, `#5bb450`, `#72bf6a`, `#8bca84`, `#acd8a7`, `#cce7c9`).
- Schedule board preserves the uploaded rounded-outline bento template geometry (`CLASS SCHEDULE`, `NAME:`, `CLASS:`, `TIME`, weekday columns, `NOTES:`).
