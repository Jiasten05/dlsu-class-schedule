# DLSU Class Schedule Generator

A weekly class schedule builder and conflict checker for De La Salle University (DLSU) students. Import your Registered Courses straight from ArchersHub (by screenshot or copy-pasted text), add or edit classes manually, and export a clean rounded-bento timetable as PNG, JPEG, PDF, or an `.ics` calendar file.

- Open online: https://jiasten05.github.io/dlsu-class-schedule/
- Direct local download (Windows, offline package): https://github.com/Jiasten05/dlsu-class-schedule/releases/download/v1.0.0/DLSU-Class-Schedule-v1.0.0.zip
- Current version: `v1.0.0` ([Changelog](CHANGELOG.md), [All Releases](https://github.com/Jiasten05/dlsu-class-schedule/releases))

## Option 1: Use online in your browser (easiest)

1. Open https://jiasten05.github.io/dlsu-class-schedule/ on your laptop or phone.
2. Click **Import ArchersHub** to drop or paste (`Ctrl+V`) a screenshot of your Registered Courses table, switch to **Paste Text** to paste copied rows, or click **Add Class** to enter classes manually.
3. Review the parsed courses, customize class colors or board theme (**Stone Paper**, **Dark OLED**, or **Clean Light**), and click **Export Schedule** to save a Landscape (16:10) timetable, a Portrait (9:16) phone wallpaper, a printable PDF, or an `.ics` file for Apple Calendar and Google Calendar.

Everything runs locally in your browser. Your schedule is saved only in your browser's `localStorage`, and screenshot OCR runs locally on your device using bundled Tesseract.js when opened online.

## Option 2: Run locally on Windows with faster Windows Native OCR

1. Download or clone this repository.
2. Double-click `Open Schedule Generator.cmd` (requires Node.js).
3. Your browser opens `http://127.0.0.1:4174/` with local Windows Native OCR enabled via `/api/ocr`. Leave the terminal window open while scanning screenshots.

## What it does

- **Smart DLSU conflict detection:** Automatically treats `LASARE*`, `SAS*`, `NSTP*`, and 0-unit Seminar/Workshop courses as non-blocking so overlapping formation sessions (like `LASARE3` and `SAS3000` on Wednesday) sit cleanly side by side instead of triggering false conflict errors. Genuine academic overlaps still raise clear red conflict alerts, and any course can be toggled Flexible manually.
- **ArchersHub screenshot OCR and copy-paste import:** Handles multi-session bracket schedules (`[ FRIDAY - 02:30 PM - 04:00 PM - Room Name : G304B - ] | [ TUESDAY - 12:45 PM - 02:15 PM - Room Name : Online - ]`), mixed On-Campus and Online classes under one course, and shorthand entries (`MW 09:15 AM - 10:45 AM A1104`).
- **Rounded-bento timetable board:** Includes editable `NAME:`, `CLASS:`, and `NOTES:` cells, auto-fits Monday through Friday (auto-adding Saturday whenever a Saturday class exists), auto-fits hours with 15-minute accurate block placement, and supports 12h/24h time formatting.
- **Class colors:** Auto-assigns distinct colors on import, with 9 DLSU greens (`#276221` through `#cce7c9`), 12 additional preset colors, and a custom hex color picker with automatic contrast text.
- **Exports:** High-resolution Landscape (16:10) and Portrait (9:16) PNG/JPEG canvas export, clean Print/PDF output, and RFC 5545 `.ics` calendar export with weekly recurrence rules.

## For developers

Run the local offline server:

```bash
node server.mjs --open
```

Run the unit tests:

```bash
node --test tests/schedule.test.mjs
```
