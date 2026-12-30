import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const engine = require(path.join(__dirname, '..', 'schedule-engine.js'));

const SAMPLE_ARCHERSHUB_COPY_TEXT = `
Registered Courses
CCAPDEV\tWEB APPLICATION DEVELOPMENT\tLecture and Laboratory\t3\tS07\t[ FRIDAY - 02:30 PM - 04:00 PM - Room Name : G304B - ] | [ TUESDAY - 12:45 PM - 02:15 PM - Room Name : Online - ]
CCDSTRU\tDISCRETE STRUCTURES\tLecture\t3\tS05\t[ MONDAY - 11:00 AM - 12:30 PM - Room Name : G204 - ] | [ THURSDAY - 11:00 AM - 12:30 PM - Room Name : G201 - ]
ISSCRTY\tINFORMATION SECURITY\tLecture\t3\tS02\t[ MONDAY - 02:30 PM - 04:00 PM - Room Name : G206 - ] | [ THURSDAY - 02:30 PM - 04:00 PM - Room Name : G206 - ]
ISSTRMA\tIT STRATEGIC MANAGEMENT\tLecture\t3\tS02\t[ FRIDAY - 09:15 AM - 10:45 AM - Room Name : G208 - ] | [ TUESDAY - 09:15 AM - 10:45 AM - Room Name : Online - ]
LASARE3\tLASALLIAN RECOLLECTION 3\tSeminar / Workshop\t0\tC57\t[ WEDNESDAY - 03:15 PM - 04:15 PM - Room Name : Y407 - ]
LCLSTWO\tLASALLIAN STUDIES 2\tLecture\t1\tY21\t[ MONDAY - 07:30 AM - 09:30 AM - Room Name : Online - ]
SAS3000\tSTUDENT AFFAIRS SERVICES 3000 (CAREER DEVELOPMENT)\tSeminar / Workshop\t0\tC71\t[ WEDNESDAY - 02:30 PM - 04:00 PM - Room Name : Online - ]
`;

test('DLSU 9-shade green palette includes exact user hex values with contrast metadata', () => {
  const expected = [
    '#276221', '#3b8132', '#46923c', '#52a447', '#5bb450',
    '#72bf6a', '#8bca84', '#acd8a7', '#cce7c9',
  ];
  assert.equal(engine.DLSU_GREENS.length, 9);
  assert.deepEqual(engine.DLSU_GREENS.map((c) => c.hex.toLowerCase()), expected);
  engine.DLSU_GREENS.forEach((swatch) => {
    assert.ok(swatch.ink, 'swatch has foreground ink');
    assert.ok(swatch.name, 'swatch has readable name');
  });
});

test('normalizeOcrTimeToken and parseTimeToMinutes fix real ArchersHub OCR artifacts', () => {
  assert.equal(engine.parseTimeToMinutes('02:30 PM'), 14 * 60 + 30);
  assert.equal(engine.parseTimeToMinutes('oa:oo PM'), 16 * 60);
  assert.equal(engine.parseTimeToMinutes('07:30 AM'), 7 * 60 + 30);
  assert.equal(engine.parseTimeToMinutes('12:45 PM'), 12 * 60 + 45);
  assert.equal(engine.parseTimeToMinutes('12:00 AM'), 0);
  assert.equal(engine.parseTimeToMinutes('14:30'), 14 * 60 + 30);
  assert.equal(engine.formatMinutes(14 * 60 + 30, false), '2:30 PM');
  assert.equal(engine.formatMinutes(14 * 60 + 30, true), '14:30');
  assert.equal(engine.formatMinutes(8 * 60, true), '08:00');
});

test('isDefaultFlexibleCourse detects DLSU non-blocking courses accurately', () => {
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'LASARE3', units: 0, type: 'Seminar / Workshop' }), true);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'LASARE1', units: 0, type: 'Lecture' }), true);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'SAS3000', units: 0, type: 'Seminar / Workshop' }), true);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'SAS1000', units: 0, type: '' }), true);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'NSTP101', units: 0, type: 'Lecture' }), true);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'MYSEM01', units: 0, type: 'Seminar / Workshop' }), true);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'CCAPDEV', units: 3, type: 'Lecture and Laboratory' }), false);
  assert.equal(engine.isDefaultFlexibleCourse({ code: 'LCLSTWO', units: 1, type: 'Lecture' }), false);
});

test('parseArchersHubText parses all 7 courses and 11 sessions from copied ArchersHub text', () => {
  const parsed = engine.parseArchersHubText(SAMPLE_ARCHERSHUB_COPY_TEXT);
  assert.equal(parsed.length, 7);

  const byCode = Object.fromEntries(parsed.map((c) => [c.code, c]));
  assert.equal(byCode.CCAPDEV.section, 'S07');
  assert.equal(byCode.CCAPDEV.units, 3);
  assert.equal(byCode.CCAPDEV.flexible, false);
  assert.equal(byCode.CCAPDEV.sessions.length, 2);
  assert.equal(byCode.CCAPDEV.sessions[0].day, 'FRI');
  assert.equal(byCode.CCAPDEV.sessions[0].room, 'G304B');
  assert.equal(byCode.CCAPDEV.sessions[0].isOnline, false);
  assert.equal(byCode.CCAPDEV.sessions[1].day, 'TUE');
  assert.equal(byCode.CCAPDEV.sessions[1].isOnline, true);

  assert.equal(byCode.LASARE3.units, 0);
  assert.equal(byCode.LASARE3.section, 'C57');
  assert.equal(byCode.LASARE3.flexible, true);
  assert.equal(byCode.LASARE3.sessions[0].day, 'WED');
  assert.equal(byCode.LASARE3.sessions[0].startMin, 15 * 60 + 15);
  assert.equal(byCode.LASARE3.sessions[0].endMin, 16 * 60 + 15);
  assert.equal(byCode.LASARE3.sessions[0].room, 'Y407');

  assert.equal(byCode.SAS3000.units, 0);
  assert.equal(byCode.SAS3000.section, 'C71');
  assert.equal(byCode.SAS3000.flexible, true);
  assert.equal(byCode.SAS3000.sessions[0].day, 'WED');
  assert.equal(byCode.SAS3000.sessions[0].startMin, 14 * 60 + 30);
  assert.equal(byCode.SAS3000.sessions[0].endMin, 16 * 60);
  assert.equal(byCode.SAS3000.sessions[0].isOnline, true);

  const totalSessions = parsed.reduce((sum, c) => sum + c.sessions.length, 0);
  assert.equal(totalSessions, 11);
});

test('parseArchersHubText also supports shorthand copy-paste and multi-line wrapped rows', () => {
  const multiline = `
CCAPDEV
WEB APPLICATION DEVELOPMENT
Lecture and Laboratory
3
S07
[ FRIDAY - 02:30 PM - 04:00 PM - Room Name : G304B - ] | [ TUESDAY - 12:45 PM - 02:15 PM - Room Name : Online - ]
GEPCOMM S12 MW 09:15 AM - 10:45 AM A1104
`;
  const parsed = engine.parseArchersHubText(multiline);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].code, 'CCAPDEV');
  assert.equal(parsed[0].sessions.length, 2);
  assert.equal(parsed[1].code, 'GEPCOMM');
  assert.equal(parsed[1].sessions.length, 2);
  assert.deepEqual(parsed[1].sessions.map((s) => s.day), ['MON', 'WED']);
  assert.equal(parsed[1].sessions[0].room, 'A1104');
});

test('parseArchersHubOcrWords reconstructs all 7 courses from real Windows Native OCR bbox output', () => {
  const fixturePath = path.join(
    'C:', 'Users', 'justi', '.gemini', 'antigravity', 'brain',
    '4b12570c-83d6-4c54-a381-779dde25f6f9', '.system_generated', 'steps', '48', 'output.txt'
  );
  if (!fs.existsSync(fixturePath)) {
    return;
  }
  const raw = fs.readFileSync(fixturePath, 'utf8');
  const jsonStart = raw.indexOf('{');
  const ocrPayload = JSON.parse(raw.slice(jsonStart).trim());

  const parsed = engine.parseArchersHubOcrWords(ocrPayload.words, ocrPayload.text);
  assert.equal(parsed.length, 7);

  const byCode = Object.fromEntries(parsed.map((c) => [c.code, c]));
  assert.equal(byCode.CCAPDEV.sessions.length, 2);
  assert.equal(byCode.CCAPDEV.sessions[0].endMin, 16 * 60, 'repaired oa:oo PM to 16:00');
  assert.equal(byCode.CCDSTRU.section, 'S05', 'repaired sos to S05');
  assert.equal(byCode.CCDSTRU.sessions.length, 2);
  assert.equal(byCode.ISSCRTY.sessions.length, 2);
  assert.equal(byCode.ISSTRMA.sessions.length, 2);
  assert.equal(byCode.ISSTRMA.sessions[1].isOnline, true);
  assert.equal(byCode.LASARE3.units, 0);
  assert.equal(byCode.LASARE3.flexible, true);
  assert.equal(byCode.LCLSTWO.units, 1);
  assert.equal(byCode.LCLSTWO.sessions[0].startMin, 7 * 60 + 30);
  assert.equal(byCode.SAS3000.units, 0);
  assert.equal(byCode.SAS3000.flexible, true);
  assert.equal(byCode.SAS3000.sessions[0].endMin, 16 * 60);
});

test('analyzeSchedule treats LASARE3 + SAS3000 as non-blocking overlap, not hard conflict, and assigns side-by-side lanes', () => {
  const courses = engine.parseArchersHubText(SAMPLE_ARCHERSHUB_COPY_TEXT);
  const analysis = engine.analyzeSchedule(courses);

  assert.equal(analysis.hardConflicts.length, 0);
  assert.equal(analysis.flexibleOverlaps.length, 1);
  assert.equal(analysis.flexibleOverlaps[0].day, 'WED');
  assert.equal(analysis.flexibleOverlaps[0].overlapStartMin, 15 * 60 + 15);
  assert.equal(analysis.flexibleOverlaps[0].overlapEndMin, 16 * 60);

  const wedBlocks = analysis.placedSessions.filter((s) => s.day === 'WED');
  assert.equal(wedBlocks.length, 2);
  assert.equal(wedBlocks[0].laneCount, 2);
  assert.equal(wedBlocks[1].laneCount, 2);
  assert.notEqual(wedBlocks[0].laneIndex, wedBlocks[1].laneIndex);

  assert.deepEqual(analysis.gridDays, ['MON', 'TUE', 'WED', 'THU', 'FRI']);
  assert.equal(analysis.startHour, 7);
  assert.equal(analysis.endHour, 17);
  assert.equal(analysis.stats.academicUnits, 13);
  assert.equal(analysis.stats.nonAcademicCourses, 2);
});

test('analyzeSchedule flags hard conflict when two non-flexible courses overlap and auto-adds Saturday when present', () => {
  const courses = [
    engine.createCourse({
      code: 'CCPROG1',
      units: 3,
      section: 'S11',
      flexible: false,
      sessions: [{ day: 'MON', startMin: 540, endMin: 630, room: 'G201', isOnline: false }],
    }),
    engine.createCourse({
      code: 'CSMATH1',
      units: 3,
      section: 'S12',
      flexible: false,
      sessions: [
        { day: 'MON', startMin: 600, endMin: 690, room: 'G204', isOnline: false },
        { day: 'SAT', startMin: 600, endMin: 720, room: 'Online', isOnline: true },
      ],
    }),
  ];

  const analysis = engine.analyzeSchedule(courses);
  assert.equal(analysis.hardConflicts.length, 1);
  assert.equal(analysis.hardConflicts[0].day, 'MON');
  assert.equal(analysis.hardConflicts[0].overlapStartMin, 600);
  assert.equal(analysis.hardConflicts[0].overlapEndMin, 630);
  assert.deepEqual(analysis.gridDays, ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']);
});

test('generateIcs produces valid RFC 5545 VCALENDAR output with weekly RRULEs', () => {
  const courses = engine.parseArchersHubText(SAMPLE_ARCHERSHUB_COPY_TEXT);
  const ics = engine.generateIcs(
    { studentName: 'Justin', classLabel: 'Term 2 AY 2026-2027', courses },
    { termStart: '2027-01-04', termEnd: '2027-04-17', includeFlexible: true }
  );
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('END:VCALENDAR'));
  assert.ok(ics.includes('SUMMARY:CCAPDEV (S07)'));
  assert.ok(ics.includes('LOCATION:G304B'));
  assert.ok(ics.includes('LOCATION:Online'));
  assert.ok(ics.includes('RRULE:FREQ=WEEKLY;BYDAY=FR;UNTIL=20270417T235959'));

  const icsNoFlex = engine.generateIcs(
    { studentName: 'Justin', classLabel: 'Term 2', courses },
    { termStart: '2027-01-04', termEnd: '2027-04-17', includeFlexible: false }
  );
  assert.ok(!icsNoFlex.includes('SUMMARY:LASARE3'));
  assert.ok(!icsNoFlex.includes('SUMMARY:SAS3000'));
});

test('Multi-color palette and custom hex swatches compute accessible ink colors cleanly', () => {
  assert.equal(engine.MULTI_COLORS.length, 12);
  assert.equal(engine.ALL_SWATCHES.length, 21);

  const darkCustom = engine.createCourse({ code: 'CCPROG1', customColor: '#1a2b6d', sessions: [{ day: 'MON', startMin: 540, endMin: 630 }] });
  const lightCustom = engine.createCourse({ code: 'GEPCOMM', customColor: '#ffe08a', sessions: [{ day: 'TUE', startMin: 540, endMin: 630 }] });
  const multiPreset = engine.createCourse({ code: 'CSMATH1', colorIndex: 14, sessions: [{ day: 'WED', startMin: 540, endMin: 630 }] });

  assert.equal(engine.getSwatchForCourse(darkCustom).ink, '#FFFFFF');
  assert.equal(engine.getSwatchForCourse(lightCustom).ink, '#0D140E');
  assert.equal(engine.getSwatchForCourse(multiPreset).hex, '#C93B4B');

  const analysis = engine.analyzeSchedule([darkCustom, lightCustom, multiPreset]);
  assert.equal(analysis.placedSessions[0].swatch.hex, '#1A2B6D');
  assert.equal(analysis.placedSessions[1].swatch.hex, '#FFE08A');
  assert.equal(analysis.placedSessions[2].swatch.hex, '#C93B4B');

  // Imported ArchersHub courses default to distinct multi-color swatches (not all green)
  const imported = engine.parseArchersHubText(SAMPLE_ARCHERSHUB_COPY_TEXT);
  const nonGreenCount = imported.filter((c) => c.colorIndex >= engine.DLSU_GREENS.length).length;
  assert.ok(nonGreenCount >= 5, `expected distinct non-green colors by default, got ${nonGreenCount}`);
});

test('index.html inline script parses cleanly, all DOM IDs exist, and Apple HIG + 9 DLSU greens are present', async () => {
  const vm = await import('node:vm');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(inlineScripts.length >= 1, 'inline script exists');
  inlineScripts.forEach((src, i) => {
    assert.doesNotThrow(() => new vm.Script(src, { filename: `inline-${i}.js` }));
  });

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const refs = [...html.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
  const missing = refs.filter((r) => !ids.has(r));
  assert.deepEqual(missing, [], `Missing DOM IDs: ${missing.join(', ')}`);

  // Verify all 9 user green hex values and Apple HIG accessibility media queries exist in index.html
  const expectedHex = ['#276221', '#3b8132', '#46923c', '#52a447', '#5bb450', '#72bf6a', '#8bca84', '#acd8a7', '#cce7c9'];
  expectedHex.forEach((hex) => {
    assert.ok(html.toLowerCase().includes(hex), `index.html contains ${hex}`);
  });
  assert.ok(html.includes('prefers-reduced-motion'), 'respects prefers-reduced-motion');
  assert.ok(html.includes('prefers-reduced-transparency'), 'respects prefers-reduced-transparency');
  assert.ok(html.includes('prefers-contrast: more'), 'respects prefers-contrast');
  assert.equal(engine.APP_VERSION, '1.1.0');
  assert.ok(html.includes(`v${engine.APP_VERSION}`), 'index.html displays matching app version');
  assert.ok(html.includes('manifest.webmanifest'), 'index.html links PWA manifest');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'sw.js')), 'service worker exists');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'local-server.ps1')), 'zero-Node PowerShell server exists');
});
