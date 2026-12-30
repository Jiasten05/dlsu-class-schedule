# DLSU Class Schedule Generator

A weekly class schedule builder and conflict checker for De La Salle University (DLSU) students. You can open it straight in your browser, save it as an offline app on your phone or laptop, or run it locally on Windows or Mac with no coding tools required.

- Open online: https://jiasten05.github.io/dlsu-class-schedule/
- Direct local download (Windows and Mac, ~6 MB): https://github.com/Jiasten05/dlsu-class-schedule/releases/download/v1.1.0/DLSU-Class-Schedule-v1.1.0.zip
- Current version: `v1.1.0` ([Changelog](CHANGELOG.md), [All Releases](https://github.com/Jiasten05/dlsu-class-schedule/releases))

## Option 1: Use online or install from your browser (easiest)

You do not need to download anything from GitHub to use this.

1. Open https://jiasten05.github.io/dlsu-class-schedule/ on your laptop or phone.
2. Save it as an offline app (optional):
   - Chrome or Edge on a laptop: click the small install icon on the right side of the address bar (or open the browser menu and choose `Install DLSU Class Schedule Generator`).
   - Safari on iPhone or iPad: tap the Share button at the bottom, scroll down, and tap `Add to Home Screen`.
   - Chrome on Android: tap the three-dot menu in the top right and tap `Install app` or `Add to Home screen`.

After your first visit, the schedule generator works even without internet, including screenshot scanning and image export.

## Option 2: Install locally on a Windows PC (step-by-step)

Use this option if you want a permanent Desktop shortcut and faster screenshot scanning powered by Windows' built-in OCR. You do not need Node.js or any programming software.

1. Download the app package: click [DLSU-Class-Schedule-v1.1.0.zip](https://github.com/Jiasten05/dlsu-class-schedule/releases/download/v1.1.0/DLSU-Class-Schedule-v1.1.0.zip).
2. Unzip the folder:
   - Open your `Downloads` folder.
   - Right-click `DLSU-Class-Schedule-v1.1.0.zip` and click `Extract All...`.
   - Click `Extract`. Windows will create a normal folder next to the ZIP file.
   - Important: always open the extracted folder, not the `.zip` file itself. You can move the extracted folder anywhere you like (for example, `Documents`).
3. Open the extracted folder (`DLSU-Class-Schedule-v1.1.0`) and double-click `Open Schedule Generator.cmd`.
4. If Windows shows a blue "Windows protected your PC" pop-up on the first run:
   - Click `More info`.
   - Click `Run anyway`.
   - Windows shows this warning for scripts downloaded from the internet that do not carry a paid software certificate.
5. Wait two or three seconds. Your web browser will open the schedule generator automatically, and a `DLSU Class Schedule` shortcut will be placed on your Desktop.
6. Leave the small black window open while you scan screenshots. When you finish, close both the browser tab and that window. Next time, double-click the `DLSU Class Schedule` shortcut on your Desktop.

## Option 3: Install locally on a Mac (step-by-step)

1. Download [DLSU-Class-Schedule-v1.1.0.zip](https://github.com/Jiasten05/dlsu-class-schedule/releases/download/v1.1.0/DLSU-Class-Schedule-v1.1.0.zip).
2. Open your `Downloads` folder and double-click the ZIP file to unzip it.
3. Open the unzipped folder, right-click (or Control-click) `Launch Schedule Generator.command`, and click `Open`.
4. If macOS asks whether you are sure you want to open it, click `Open` again. Your browser will open the schedule generator automatically.

## Common questions

**Do I need Node.js or programming tools to run the local version?**
No. On Windows 10 and 11, `Open Schedule Generator.cmd` uses Node.js if you already have it, and otherwise switches automatically to Windows' built-in PowerShell server (`local-server.ps1`).

**Is my schedule or ArchersHub screenshot sent to any server?**
No. Every screenshot scan, schedule edit, and image export stays on your own device. Your classes are saved only inside your browser.

**How do I import my schedule from ArchersHub?**
Click `Import ArchersHub` in the top bar. Drop a screenshot of your **Registered Courses** table, press `Ctrl+V` anywhere to paste a screenshot directly, or switch to the `Paste Text` tab and paste copied rows from ArchersHub. Check the detected courses and click `Replace Schedule` or `Add to Schedule`.

**Why don't LASARE3 and SAS3000 show up as a red conflict?**
DLSU formation and Student Affairs seminars (`LASARE`, `SAS`, `NSTP`, and 0-unit Seminar/Workshop courses) often overlap on paper in ArchersHub even though they meet on specific dates instead of every week. The app automatically marks them as **Flexible (non-blocking)** and places them neatly side by side on the timetable. Real overlaps between two regular classes still raise red conflict alerts, and you can toggle **Flexible** on or off for any course.

**Can I change the colors or save my schedule as a phone wallpaper?**
Yes. Click any course's colored square in the **Enrolled Courses** list to pick from 9 DLSU greens, 12 other colors, or any custom color. Click `Export Schedule` in the top bar to save a Landscape (16:10) timetable, a Portrait (9:16) phone wallpaper, a printable PDF, or a calendar file (`.ics`) for Apple Calendar and Google Calendar.

**How do I uninstall the local version?**
Delete the extracted `DLSU-Class-Schedule-v1.1.0` folder and delete the `DLSU Class Schedule` shortcut on your Desktop.

## What it does

- Imports ArchersHub Registered Courses from screenshots (using built-in offline OCR) or copied text, with an editable review list before importing.
- Lets you add or edit classes manually with multiple meeting times per course and separate On-Campus rooms (like `G304B`) and `Online` sessions.
- Checks for real schedule conflicts while automatically recognizing non-blocking DLSU seminar overlaps (`LASARE`, `SAS`, `NSTP`, 0-unit seminars).
- Builds a rounded-bento `CLASS SCHEDULE` board with editable `NAME:`, `CLASS:`, and `NOTES:` boxes, auto-fitting Monday–Friday (adding Saturday automatically when needed), 12h/24h times, and **Stone Paper**, **Dark OLED**, and **Clean Light** board themes.
- Exports crisp PNG and JPEG timetables (Landscape 16:10 and Phone Wallpaper 9:16), printable PDFs, and `.ics` calendar files.
- Works offline as an installable app with Dark and Light modes and automatic saving in your browser.

## For developers

Run the local server from the command line:

```bash
# Node.js
node server.mjs --open
```

```powershell
# Windows PowerShell (no Node.js needed)
powershell -ExecutionPolicy Bypass -File .\local-server.ps1 -Open
```

Run the unit tests:

```bash
node --test tests/schedule.test.mjs
```
