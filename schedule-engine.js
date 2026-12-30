(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DLSUScheduleEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const APP_VERSION = '1.1.0';

  // User's 9-shade DLSU green palette with WCAG AA (>= 4.5:1) verified ink pairings
  const DLSU_GREENS = [
    { index: 0, name: 'Deep Forest', hex: '#276221', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.84)', pillBg: 'rgba(255,255,255,0.18)', border: '#1A4416' },
    { index: 1, name: 'Pine Canopy', hex: '#3b8132', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#275920' },
    { index: 2, name: 'Taft Emerald', hex: '#46923c', ink: '#061905', inkMuted: 'rgba(6,25,5,0.82)', pillBg: 'rgba(6,25,5,0.12)', border: '#2F6B28' },
    { index: 3, name: 'La Salle Leaf', hex: '#52a447', ink: '#061905', inkMuted: 'rgba(6,25,5,0.80)', pillBg: 'rgba(6,25,5,0.11)', border: '#36752E' },
    { index: 4, name: 'Animo Green', hex: '#5bb450', ink: '#061905', inkMuted: 'rgba(6,25,5,0.78)', pillBg: 'rgba(6,25,5,0.11)', border: '#3D8435' },
    { index: 5, name: 'Fresh Meadow', hex: '#72bf6a', ink: '#081F07', inkMuted: 'rgba(8,31,7,0.78)', pillBg: 'rgba(8,31,7,0.10)', border: '#4C9645' },
    { index: 6, name: 'Soft Fern', hex: '#8bca84', ink: '#081F07', inkMuted: 'rgba(8,31,7,0.76)', pillBg: 'rgba(8,31,7,0.10)', border: '#5E9F58' },
    { index: 7, name: 'Pastel Sage', hex: '#acd8a7', ink: '#0B240A', inkMuted: 'rgba(11,36,10,0.75)', pillBg: 'rgba(11,36,10,0.09)', border: '#7BB076' },
    { index: 8, name: 'Mint Mist', hex: '#cce7c9', ink: '#0D290C', inkMuted: 'rgba(13,41,12,0.76)', pillBg: 'rgba(13,41,12,0.08)', border: '#92BC8E' },
  ];

  // Curated Multi-Color Palette (Apple HIG & soft editorial tones, all WCAG AA >= 4.5:1)
  const MULTI_COLORS = [
    { index: 9,  name: 'Ocean Blue',      hex: '#0A66C2', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#07498C' },
    { index: 10, name: 'Sky Mist',        hex: '#A7D4F5', ink: '#092338', inkMuted: 'rgba(9,35,56,0.78)',     pillBg: 'rgba(9,35,56,0.10)',     border: '#6FA9D4' },
    { index: 11, name: 'Royal Indigo',    hex: '#4B48C6', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#353294' },
    { index: 12, name: 'Soft Lavender',   hex: '#D2CCFA', ink: '#181242', inkMuted: 'rgba(24,18,66,0.78)',    pillBg: 'rgba(24,18,66,0.10)',    border: '#9C93DE' },
    { index: 13, name: 'Plum Berry',      hex: '#8E3BB8', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#662687' },
    { index: 14, name: 'Coral Rose',      hex: '#C93B4B', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#942834' },
    { index: 15, name: 'Blush Peach',     hex: '#F7C6CB', ink: '#3A0B11', inkMuted: 'rgba(58,11,17,0.78)',    pillBg: 'rgba(58,11,17,0.09)',    border: '#D9939B' },
    { index: 16, name: 'Warm Amber',      hex: '#E89A2C', ink: '#241200', inkMuted: 'rgba(36,18,0,0.80)',     pillBg: 'rgba(36,18,0,0.11)',     border: '#B57418' },
    { index: 17, name: 'Butter Cream',    hex: '#F4DC8B', ink: '#291D00', inkMuted: 'rgba(41,29,0,0.78)',     pillBg: 'rgba(41,29,0,0.10)',     border: '#C9AE59' },
    { index: 18, name: 'Teal Lagoon',     hex: '#167485', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#0E525E' },
    { index: 19, name: 'Terracotta',      hex: '#B85335', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.86)', pillBg: 'rgba(255,255,255,0.18)', border: '#873A23' },
    { index: 20, name: 'Slate Stone',     hex: '#4E5861', ink: '#FFFFFF', inkMuted: 'rgba(255,255,255,0.85)', pillBg: 'rgba(255,255,255,0.18)', border: '#353C42' },
  ];

  const ALL_SWATCHES = [...DLSU_GREENS, ...MULTI_COLORS];

  // Spread default auto-assigned colors across distinct hues (Multi-Color default) or 9 DLSU greens
  const GREEN_COLOR_ORDER = [0, 3, 6, 1, 5, 8, 2, 7, 4];
  const MULTI_COLOR_ORDER = [0, 9, 14, 16, 11, 18, 13, 19, 10, 15, 12, 17, 20];
  const DEFAULT_COLOR_ORDER = MULTI_COLOR_ORDER;

  function hexToRgb(hex) {
    const clean = String(hex || '').trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function relativeLuminance({ r, g, b }) {
    const toLin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  function buildCustomSwatch(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return ALL_SWATCHES[0];
    const normHex = `#${String(hex).trim().replace(/^#/, '').toUpperCase()}`;
    const lum = relativeLuminance(rgb);
    const useDarkInk = lum > 0.22;
    const darken = (v) => Math.max(0, Math.round(v * 0.74));
    const borderHex = `#${[darken(rgb.r), darken(rgb.g), darken(rgb.b)].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
    return {
      index: -1,
      name: `Custom (${normHex})`,
      hex: normHex,
      ink: useDarkInk ? '#0D140E' : '#FFFFFF',
      inkMuted: useDarkInk ? 'rgba(13,20,14,0.78)' : 'rgba(255,255,255,0.85)',
      pillBg: useDarkInk ? 'rgba(13,20,14,0.10)' : 'rgba(255,255,255,0.18)',
      border: borderHex,
    };
  }

  function getSwatchForCourse(course) {
    if (course && course.customColor && hexToRgb(course.customColor)) {
      return buildCustomSwatch(course.customColor);
    }
    const idx = Number.isInteger(course?.colorIndex) ? course.colorIndex : 0;
    return ALL_SWATCHES[((idx % ALL_SWATCHES.length) + ALL_SWATCHES.length) % ALL_SWATCHES.length] || ALL_SWATCHES[0];
  }

  const DAYS = [
    { key: 'MON', short: 'Mon', label: 'MONDAY', ics: 'MO', offset: 0 },
    { key: 'TUE', short: 'Tue', label: 'TUESDAY', ics: 'TU', offset: 1 },
    { key: 'WED', short: 'Wed', label: 'WEDNESDAY', ics: 'WE', offset: 2 },
    { key: 'THU', short: 'Thu', label: 'THURSDAY', ics: 'TH', offset: 3 },
    { key: 'FRI', short: 'Fri', label: 'FRIDAY', ics: 'FR', offset: 4 },
    { key: 'SAT', short: 'Sat', label: 'SATURDAY', ics: 'SA', offset: 5 },
  ];

  const DAY_BY_KEY = Object.fromEntries(DAYS.map((d) => [d.key, d]));

  const DAY_NAME_MAP = {
    MONDAY: 'MON', MON: 'MON', M: 'MON',
    TUESDAY: 'TUE', TUE: 'TUE', TUES: 'TUE', T: 'TUE',
    WEDNESDAY: 'WED', WED: 'WED', W: 'WED',
    THURSDAY: 'THU', THU: 'THU', THUR: 'THU', THURS: 'THU', TH: 'THU', H: 'THU', R: 'THU',
    FRIDAY: 'FRI', FRI: 'FRI', F: 'FRI',
    SATURDAY: 'SAT', SAT: 'SAT', S: 'SAT',
  };

  let idCounter = 1;
  function makeId(prefix = 'id') {
    idCounter += 1;
    return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
  }

  function isDefaultFlexibleCourse({ code = '', units = 3, type = '' } = {}) {
    const c = String(code).trim().toUpperCase().replace(/\s+/g, '');
    const t = String(type).trim().toLowerCase();
    const u = Number(units);
    if (/^(LASARE\d*|SAS\d+|NSTP\w*)$/.test(c)) return true;
    if (Number.isFinite(u) && u === 0 && (t.includes('seminar') || t.includes('workshop') || t.includes('recollection') || t.includes('formation'))) {
      return true;
    }
    return false;
  }

  function normalizeOcrTimeToken(raw) {
    if (!raw) return '';
    let s = String(raw).trim();
    // Preserve AM/PM before replacing OCR digit-letter confusions in numeric part
    const ampmMatch = s.match(/\b([AP]\.?M\.?)\b/i);
    const ampm = ampmMatch ? ampmMatch[1].replace(/\./g, '').toUpperCase() : '';
    let numPart = ampmMatch ? s.slice(0, ampmMatch.index).trim() : s;

    numPart = numPart
      .replace(/[oOQD]/g, '0')
      .replace(/[aA]/g, '4')
      .replace(/[iIl|]/g, '1')
      .replace(/[sS]/g, '5')
      .replace(/[zZ]/g, '2')
      .replace(/[bB]/g, '8')
      .replace(/[gG]/g, '9')
      .replace(/[;.]/g, ':')
      .replace(/\s+/g, '');

    return ampm ? `${numPart} ${ampm}` : numPart;
  }

  function parseTimeToMinutes(str) {
    if (typeof str === 'number' && Number.isFinite(str)) return str;
    if (!str) return null;
    const cleaned = normalizeOcrTimeToken(str);
    const m = cleaned.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!m) {
      // Also support compact 4-digit military like 0915 or 1430
      const compact = cleaned.match(/^(\d{2})(\d{2})(?:\s*(AM|PM))?$/i);
      if (!compact) return null;
      return convertHourMinToMinutes(Number(compact[1]), Number(compact[2]), compact[3]);
    }
    return convertHourMinToMinutes(Number(m[1]), Number(m[2]), m[3]);
  }

  function convertHourMinToMinutes(hour, minute, meridiem) {
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
    if (minute < 0 || minute > 59) return null;
    let h = hour;
    if (meridiem) {
      const mer = meridiem.toUpperCase();
      if (h < 1 || h > 12) return null;
      if (mer === 'AM') {
        h = h === 12 ? 0 : h;
      } else if (mer === 'PM') {
        h = h === 12 ? 12 : h + 12;
      }
    } else if (h < 0 || h > 23) {
      return null;
    }
    return h * 60 + minute;
  }

  function formatMinutes(totalMin, use24h = false) {
    if (!Number.isFinite(totalMin)) return '';
    const clamped = Math.max(0, Math.min(24 * 60, Math.round(totalMin)));
    const h24 = Math.floor(clamped / 60) % 24;
    const min = clamped % 60;
    const mm = String(min).padStart(2, '0');
    if (use24h) {
      return `${String(h24).padStart(2, '0')}:${mm}`;
    }
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${mm} ${suffix}`;
  }

  function formatTimeRange(startMin, endMin, use24h = false) {
    return `${formatMinutes(startMin, use24h)} - ${formatMinutes(endMin, use24h)}`;
  }

  function normalizeRoom(rawRoom) {
    if (!rawRoom) return { room: 'TBA', isOnline: false };
    let r = String(rawRoom)
      .replace(/^[\s:\-\[\]|]+/, '')
      .replace(/[\s:\-\[\]|]+$/, '')
      .replace(/\s+-\s*$/, '')
      .replace(/-l$/i, '')
      .trim();
    if (!r) return { room: 'TBA', isOnline: false };
    if (/^online$/i.test(r) || /\bonline\b/i.test(r)) {
      return { room: 'Online', isOnline: true };
    }
    // Common DLSU room codes (G204, G304B, Y407, A1104, V202, LS212, SJ301, M204)
    r = r.toUpperCase();
    return { room: r, isOnline: false };
  }

  function normalizeSection(raw) {
    if (!raw) return '';
    let s = String(raw).trim().toUpperCase();
    if (s === 'SOS' || s === '505') return 'S05';
    if (s === 'SO7' || s === '507') return 'S07';
    if (s === 'SO2' || s === '502') return 'S02';
    // Typical DLSU section format: 1-2 letters followed by 2 digits (e.g., S07, C57, Y21, X22, EA1, S11A)
    s = s.replace(/^([A-Z])O(\d)$/, '$10$2');
    s = s.replace(/^([A-Z])O([S5])$/, '$105');
    return s;
  }

  function parseUnitsToken(raw) {
    if (raw === undefined || raw === null || raw === '') return null;
    const s = String(raw).trim();
    if (/^[oO]$/.test(s)) return 0;
    if (/^[lI|]$/.test(s)) return 1;
    const n = Number(s);
    if (Number.isFinite(n) && n >= 0 && n <= 12) return n;
    return null;
  }

  function expandDayShorthand(token) {
    const t = String(token || '').trim().toUpperCase();
    if (!t) return [];
    if (DAY_NAME_MAP[t]) return [DAY_NAME_MAP[t]];
    if (t === 'TTH' || t === 'TH' && false) return ['TUE', 'THU'];
    // Handle slash/comma separated like M/W or MON,THU
    if (/[\/,&]/.test(t)) {
      const parts = t.split(/[\/,&]+/).map((p) => p.trim()).filter(Boolean);
      const out = [];
      parts.forEach((p) => {
        if (DAY_NAME_MAP[p]) out.push(DAY_NAME_MAP[p]);
      });
      return [...new Set(out)];
    }
    // Parse compact DLSU combos: MW, MWF, TTH, TF, MH, WF, TH (note: TH alone is Thursday, TTH is Tue+Thu, MH is Mon+Thu)
    if (/^[MTWHFRS]+$/.test(t) && t.length <= 5) {
      const out = [];
      let i = 0;
      while (i < t.length) {
        if (t.slice(i, i + 2) === 'TH') {
          out.push('THU');
          i += 2;
        } else {
          const ch = t[i];
          if (DAY_NAME_MAP[ch]) out.push(DAY_NAME_MAP[ch]);
          i += 1;
        }
      }
      return [...new Set(out)];
    }
    return [];
  }

  function createSession(partial = {}) {
    const roomInfo = normalizeRoom(partial.isOnline ? 'Online' : (partial.room || 'TBA'));
    const dayKey = DAY_NAME_MAP[String(partial.day || 'MON').toUpperCase()] || 'MON';
    const startMin = typeof partial.startMin === 'number' ? partial.startMin : (parseTimeToMinutes(partial.start) ?? 540);
    const endMin = typeof partial.endMin === 'number' ? partial.endMin : (parseTimeToMinutes(partial.end) ?? Math.min(23 * 60, startMin + 90));
    return {
      id: partial.id || makeId('sess'),
      day: dayKey,
      startMin,
      endMin: endMin > startMin ? endMin : Math.min(23 * 60 + 45, startMin + 60),
      room: partial.isOnline ? 'Online' : roomInfo.room,
      isOnline: Boolean(partial.isOnline || roomInfo.isOnline),
    };
  }

  function createCourse(partial = {}, colorOrderIndex = 0) {
    const code = String(partial.code || '').trim().toUpperCase();
    const title = String(partial.title || '').trim();
    const type = String(partial.type || 'Lecture').trim();
    const units = Number.isFinite(Number(partial.units)) && partial.units !== '' ? Number(partial.units) : 3;
    const section = normalizeSection(partial.section || '');
    const colorIndex = Number.isInteger(partial.colorIndex) && partial.colorIndex >= 0 && partial.colorIndex < ALL_SWATCHES.length
      ? partial.colorIndex
      : DEFAULT_COLOR_ORDER[colorOrderIndex % DEFAULT_COLOR_ORDER.length];
    const customColor = partial.customColor && hexToRgb(partial.customColor)
      ? `#${String(partial.customColor).trim().replace(/^#/, '').toUpperCase()}`
      : '';
    const flexible = typeof partial.flexible === 'boolean'
      ? partial.flexible
      : isDefaultFlexibleCourse({ code, units, type });
    const sessions = Array.isArray(partial.sessions)
      ? partial.sessions.map((s) => createSession(s))
      : [];

    return {
      id: partial.id || makeId('course'),
      code,
      title,
      type,
      units,
      section,
      colorIndex,
      customColor,
      flexible,
      sessions,
    };
  }

  // Extract ArchersHub bracketed or freeform schedule sessions from a schedule string
  function extractSessionsFromScheduleText(scheduleStr) {
    if (!scheduleStr) return [];
    const text = String(scheduleStr)
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();

    const sessions = [];

    // Pattern 1: ArchersHub format:
    // [ FRIDAY - 02:30 PM - 04:00 PM - Room Name : G304B - ]
    // Tolerates OCR confusions like oa:oo PM, missing brackets, "-l", "I" separator
    const fullDayRe = /\b(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY)\b\s*[-:]?\s*([0-9oOaAiIl|sSzZbBgG]{1,2}[:;.][0-9oOaAiIl|sSzZbBgG]{2}\s*[AP]\.?M\.?|[0-9oOaAiIl|]{1,2}[:;.][0-9oOaAiIl|]{2})\s*[-–]\s*([0-9oOaAiIl|sSzZbBgG]{1,2}[:;.][0-9oOaAiIl|sSzZbBgG]{2}\s*[AP]\.?M\.?|[0-9oOaAiIl|]{1,2}[:;.][0-9oOaAiIl|]{2})(.*?)(?=\[|\b(?:MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY)\b|$)/gi;

    let match;
    while ((match = fullDayRe.exec(text)) !== null) {
      const dayKey = DAY_NAME_MAP[match[1].toUpperCase()];
      const startMin = parseTimeToMinutes(match[2]);
      const endMin = parseTimeToMinutes(match[3]);
      if (!dayKey || startMin === null || endMin === null || endMin <= startMin) continue;

      const tail = match[4] || '';
      let roomRaw = '';
      const roomColon = tail.match(/Room\s*Name\s*[:;]?\s*([^\-\]\[]+)/i) || tail.match(/Name\s*[:;]\s*([^\-\]\[]+)/i) || tail.match(/:\s*([A-Za-z0-9][A-Za-z0-9\s/]*?)(?:\s*-\s*[\]l|]?|$)/i);
      if (roomColon) {
        roomRaw = roomColon[1].trim();
      } else if (/\bonline\b/i.test(tail)) {
        roomRaw = 'Online';
      } else {
        const roomToken = tail.match(/\b([A-Z]{1,3}\d{3,4}[A-Z]?)\b/i);
        if (roomToken) roomRaw = roomToken[1];
      }

      const norm = normalizeRoom(roomRaw);
      sessions.push(createSession({
        day: dayKey,
        startMin,
        endMin,
        room: norm.room,
        isOnline: norm.isOnline,
      }));
    }

    if (sessions.length > 0) return deduplicateSessions(sessions);

    // Pattern 2: Shorthand format (e.g. "MW 09:15 AM - 10:45 AM A1104" or "TTH 12:45-14:15 Online")
    const shortRe = /\b(MWF|TTH|MW|MH|TF|WF|TH|MON|TUE|WED|THU|FRI|SAT|[MTWHFS](?:\/[MTWHFS])+)\b\s+([0-9]{1,2}:[0-9]{2}(?:\s*[AP]M)?)\s*[-–]\s*([0-9]{1,2}:[0-9]{2}(?:\s*[AP]M)?)(?:\s+([A-Za-z0-9\-/]+))?/gi;
    while ((match = shortRe.exec(text)) !== null) {
      const days = expandDayShorthand(match[1]);
      const startMin = parseTimeToMinutes(match[2]);
      const endMin = parseTimeToMinutes(match[3]);
      if (!days.length || startMin === null || endMin === null || endMin <= startMin) continue;
      const norm = normalizeRoom(match[4] || 'TBA');
      days.forEach((dayKey) => {
        sessions.push(createSession({
          day: dayKey,
          startMin,
          endMin,
          room: norm.room,
          isOnline: norm.isOnline,
        }));
      });
    }

    return deduplicateSessions(sessions);
  }

  function deduplicateSessions(sessions) {
    const seen = new Set();
    return sessions.filter((s) => {
      const key = `${s.day}|${s.startMin}|${s.endMin}|${s.room}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // Matches realistic DLSU course codes like CCAPDEV, CCDSTRU, LASARE3, LCLSTWO, SAS3000, GEPCOMM, NSTP101, CS-MATH1
  function isLikelyDlsuCourseCode(token) {
    if (!token) return false;
    const t = String(token).trim().toUpperCase();
    if (t.length < 5 || t.length > 10) return false;
    const stopWords = new Set([
      'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY',
      'ONLINE', 'LECTURE', 'SEMINAR', 'WORKSHOP', 'COURSES', 'REGISTERED', 'LABORATORY',
      'STUDENT', 'AFFAIRS', 'SERVICES', 'CAREER', 'SECTION', 'SCHEDULE', 'DISCRETE',
      'STRATEGIC', 'SECURITY', 'STUDIES', 'LASALLIAN', 'INFORMATION', 'DEVELOPMENT',
      'MANAGEMENT', 'STRUCTURES', 'APPLICATION', 'RECOLLECTION',
    ]);
    if (stopWords.has(t)) return false;
    // DLSU codes are almost always 7 chars (CCAPDEV, LASARE3, SAS3000, NSTP101, GEPCOMM) or 5-8 uppercase alphanumeric starting with 2+ letters
    return /^[A-Z]{2,7}[A-Z0-9]{1,4}$/.test(t) && /[A-Z]{3}/.test(t);
  }

  function parseArchersHubText(rawText) {
    if (!rawText || !String(rawText).trim()) return [];
    const lines = String(rawText)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !/^registered courses$/i.test(l) && !/^course\s+code/i.test(l));

    // Group lines into course records (either tab-separated single rows, or multi-line blocks starting with a DLSU course code)
    const records = [];
    let current = null;

    lines.forEach((line) => {
      // Check if tab-separated ArchersHub row
      if (line.includes('\t')) {
        const cols = line.split('\t').map((c) => c.trim()).filter((c) => c !== '');
        if (cols.length >= 2 && isLikelyDlsuCourseCode(cols[0])) {
          const code = cols[0].toUpperCase();
          const sessions = extractSessionsFromScheduleText(line);
          let title = '';
          let type = 'Lecture';
          let units = 3;
          let section = '';

          if (cols.length >= 6) {
            title = cols[1];
            type = cols[2];
            const u = parseUnitsToken(cols[3]);
            if (u !== null) units = u;
            section = normalizeSection(cols[4]);
          } else {
            // Flexible column discovery
            cols.slice(1).forEach((col) => {
              if (/\[|\b(?:MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY)\b/i.test(col)) return;
              const u = parseUnitsToken(col);
              if (u !== null && /^\d(?:\.0)?$/.test(col)) {
                units = u;
              } else if (/^(Lecture|Seminar|Laboratory|Workshop)/i.test(col)) {
                type = col;
              } else if (/^[A-Z]{1,2}\d{2}[A-Z]?$/i.test(col)) {
                section = normalizeSection(col);
              } else if (!title) {
                title = col;
              }
            });
          }

          records.push({ code, title, type, units, section, sessions });
          current = null;
          return;
        }
      }

      // Check if line starts with a DLSU course code
      const firstTokenMatch = line.match(/^([A-Z]{2,7}[A-Z0-9]{1,4})(?:\s+(.*))?$/);
      if (firstTokenMatch && isLikelyDlsuCourseCode(firstTokenMatch[1])) {
        if (current) records.push(finalizeTextRecord(current));
        current = { code: firstTokenMatch[1].toUpperCase(), lines: [firstTokenMatch[2] || ''].filter(Boolean) };
      } else if (current) {
        current.lines.push(line);
      }
    });

    if (current) records.push(finalizeTextRecord(current));

    return records
      .filter((r) => r.code && r.sessions.length > 0)
      .map((r, idx) => createCourse(r, idx));
  }

  function finalizeTextRecord(rec) {
    const joined = rec.lines.join(' ');
    const sessions = extractSessionsFromScheduleText(joined);

    let title = '';
    let type = 'Lecture';
    let units = 3;
    let section = '';

    rec.lines.forEach((l) => {
      if (/\[|\b(?:MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY)\b/i.test(l)) {
        // Check if shorthand line also carries section before days: e.g. "S12 MW 09:15 AM - 10:45 AM A1104"
        const secMatch = l.match(/^([A-Z]{1,2}\d{2}[A-Z]?)\s+(?=(?:MWF|TTH|MW|MH|TF|WF|TH|MON|TUE|WED|THU|FRI|SAT)\b)/i);
        if (secMatch && !section) section = normalizeSection(secMatch[1]);
        return;
      }
      if (/^(Lecture|Seminar|Laboratory|Workshop)/i.test(l)) {
        type = l;
      } else if (/^[0-9oO](?:\.0)?$/.test(l)) {
        const u = parseUnitsToken(l);
        if (u !== null) units = u;
      } else if (/^[A-Z]{1,2}\d{2}[A-Z]?$/i.test(l) || /^sos$/i.test(l)) {
        section = normalizeSection(l);
      } else if (!title && l.length > 2) {
        title = l;
      }
    });

    // If units weren't explicitly found, infer 0 for LASARE/SAS/NSTP
    if (isDefaultFlexibleCourse({ code: rec.code, units: 0, type }) && !rec.lines.some((l) => /^[0-9oO]$/.test(l))) {
      units = 0;
    }

    return { code: rec.code, title, type, units, section, sessions };
  }

  // Spatial row-band reconstruction for Windows Native OCR / Tesseract word bounding boxes
  function parseArchersHubOcrWords(words, fallbackText = '') {
    if (!Array.isArray(words) || words.length === 0) {
      return parseArchersHubText(fallbackText);
    }

    const cleanWords = words
      .filter((w) => w && typeof w.text === 'string' && w.text.trim() && w.bbox)
      .map((w) => ({
        text: w.text.trim(),
        x0: Number(w.bbox.x0) || 0,
        y0: Number(w.bbox.y0) || 0,
        x1: Number(w.bbox.x1) || 0,
        y1: Number(w.bbox.y1) || 0,
        yc: ((Number(w.bbox.y0) || 0) + (Number(w.bbox.y1) || 0)) / 2,
        h: Math.max(4, (Number(w.bbox.y1) || 0) - (Number(w.bbox.y0) || 0)),
      }));

    if (cleanWords.length === 0) {
      return parseArchersHubText(fallbackText);
    }

    // Find the left-most cluster of course codes
    const minX = Math.min(...cleanWords.map((w) => w.x0));
    const maxX = Math.max(...cleanWords.map((w) => w.x1));
    const spanX = Math.max(1, maxX - minX);

    const codeCandidates = cleanWords
      .filter((w) => (w.x0 - minX) <= spanX * 0.16 && isLikelyDlsuCourseCode(w.text))
      .sort((a, b) => a.yc - b.yc);

    if (codeCandidates.length === 0) {
      return parseArchersHubText(fallbackText);
    }

    // Deduplicate codes on essentially the same Y coordinate
    const anchors = [];
    codeCandidates.forEach((cand) => {
      const prev = anchors[anchors.length - 1];
      if (!prev || Math.abs(cand.yc - prev.yc) > Math.max(prev.h, cand.h) * 1.2) {
        anchors.push(cand);
      }
    });

    const medianH = anchors
      .map((a) => a.h)
      .sort((a, b) => a - b)[Math.floor(anchors.length / 2)] || 12;

    // Estimate schedule column start X from first `[` or weekday word
    const scheduleMarkers = cleanWords.filter((w) =>
      w.text === '[' || /^(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY)$/i.test(w.text)
    );
    const scheduleStartX = scheduleMarkers.length > 0
      ? Math.min(...scheduleMarkers.map((w) => w.x0)) - medianH * 0.5
      : minX + spanX * 0.45;

    // Build horizontal row bands around each anchor
    const parsedCourses = [];
    anchors.forEach((anchor, idx) => {
      const prevAnchor = anchors[idx - 1];
      const nextAnchor = anchors[idx + 1];

      const topBound = prevAnchor
        ? (prevAnchor.yc + anchor.yc) / 2
        : anchor.yc - medianH * 3.5;
      const bottomBound = nextAnchor
        ? (anchor.yc + nextAnchor.yc) / 2
        : anchor.yc + medianH * 4.0;

      const rowWords = cleanWords.filter((w) => w.yc >= topBound && w.yc < bottomBound);
      const schedWords = rowWords.filter((w) => w.x0 >= scheduleStartX);
      const metaWords = rowWords.filter((w) => w.x0 < scheduleStartX && w !== anchor);

      // Reconstruct schedule text by grouping schedule words into visual sub-lines (sorted top-to-bottom, then left-to-right)
      const scheduleText = joinWordsInReadingOrder(schedWords, medianH * 0.85);
      const sessions = extractSessionsFromScheduleText(scheduleText);

      // Separate meta columns (Title, Type, Units, Section) by X position
      const codeRight = anchor.x1 + medianH * 0.4;
      const metaNonCode = metaWords.filter((w) => w.x0 >= codeRight);

      // Identify type tokens ("Lecture", "and", "Laboratory", "Seminar", "/", "Workshop")
      const typeWordSet = new Set(['lecture', 'and', 'laboratory', 'lab', 'seminar', '/', 'workshop', 'practicum', 'thesis']);
      const typeWords = metaNonCode.filter((w) => typeWordSet.has(w.text.toLowerCase()));
      const typeMinX = typeWords.length ? Math.min(...typeWords.map((w) => w.x0)) : scheduleStartX * 0.65;
      const typeMaxX = typeWords.length ? Math.max(...typeWords.map((w) => w.x1)) : scheduleStartX * 0.82;

      const titleWords = metaNonCode.filter((w) => w.x0 < typeMinX - medianH * 0.3);
      const rightOfType = metaNonCode
        .filter((w) => w.x0 > typeMaxX + medianH * 0.1 && !typeWords.includes(w))
        .sort((a, b) => a.x0 - b.x0);

      const title = joinWordsInReadingOrder(titleWords, medianH * 0.85);
      const type = joinWordsInReadingOrder(typeWords, medianH * 0.85) || 'Lecture';

      let units = 3;
      let section = '';

      rightOfType.forEach((w) => {
        const u = parseUnitsToken(w.text);
        if (u !== null && w.text.length <= 3 && !section && (w.x0 < scheduleStartX - medianH * 2.5 || /^[0-9oO]$/.test(w.text))) {
          units = u;
        } else if (/^[A-Za-z0-9]{2,5}$/.test(w.text)) {
          section = normalizeSection(w.text);
        }
      });

      parsedCourses.push(createCourse({
        code: anchor.text.toUpperCase(),
        title,
        type,
        units,
        section,
        sessions,
      }, idx));
    });

    const valid = parsedCourses.filter((c) => c.sessions.length > 0);
    return valid.length > 0 ? valid : parseArchersHubText(fallbackText);
  }

  function joinWordsInReadingOrder(words, yTolerance) {
    if (!words.length) return '';
    const sortedByY = [...words].sort((a, b) => a.yc - b.yc || a.x0 - b.x0);
    const lines = [];
    sortedByY.forEach((w) => {
      let target = lines.find((line) => Math.abs(line.yc - w.yc) <= yTolerance);
      if (!target) {
        target = { yc: w.yc, words: [] };
        lines.push(target);
      }
      target.words.push(w);
    });
    lines.sort((a, b) => a.yc - b.yc);
    return lines
      .map((line) => line.words.sort((a, b) => a.x0 - b.x0).map((w) => w.text).join(' '))
      .join(' ');
  }

  function analyzeSchedule(courses, options = {}) {
    const list = Array.isArray(courses) ? courses : [];
    const forceSaturday = Boolean(options.forceSaturday);

    const flat = [];
    list.forEach((course) => {
      const swatch = getSwatchForCourse(course);
      (course.sessions || []).forEach((session) => {
        if (!DAY_BY_KEY[session.day]) return;
        if (session.endMin <= session.startMin) return;
        flat.push({
          sessionId: session.id,
          courseId: course.id,
          code: course.code || 'UNTITLED',
          title: course.title || '',
          type: course.type || 'Lecture',
          units: Number.isFinite(Number(course.units)) ? Number(course.units) : 0,
          section: course.section || '',
          flexible: Boolean(course.flexible),
          colorIndex: swatch.index,
          swatch,
          day: session.day,
          startMin: session.startMin,
          endMin: session.endMin,
          room: session.isOnline ? 'Online' : (session.room || 'TBA'),
          isOnline: Boolean(session.isOnline),
          hasHardConflict: false,
          hasFlexibleOverlap: false,
          laneIndex: 0,
          laneCount: 1,
        });
      });
    });

    const hardConflicts = [];
    const flexibleOverlaps = [];

    const hasSat = forceSaturday || flat.some((s) => s.day === 'SAT');
    const gridDays = hasSat
      ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
      : ['MON', 'TUE', 'WED', 'THU', 'FRI'];

    // Pairwise overlap detection + connected-component column packing per day
    gridDays.forEach((dayKey) => {
      const dayItems = flat
        .filter((s) => s.day === dayKey)
        .sort((a, b) => a.startMin - b.startMin || (b.endMin - b.startMin) - (a.endMin - a.startMin));

      for (let i = 0; i < dayItems.length; i += 1) {
        for (let j = i + 1; j < dayItems.length; j += 1) {
          const a = dayItems[i];
          const b = dayItems[j];
          if (a.startMin < b.endMin && b.startMin < a.endMin) {
            const overlapStartMin = Math.max(a.startMin, b.startMin);
            const overlapEndMin = Math.min(a.endMin, b.endMin);
            const isFlexiblePair = a.flexible || b.flexible;
            const entry = {
              id: `${dayKey}-${a.sessionId}-${b.sessionId}`,
              day: dayKey,
              dayLabel: DAY_BY_KEY[dayKey].short,
              overlapStartMin,
              overlapEndMin,
              a: { courseId: a.courseId, code: a.code, section: a.section, flexible: a.flexible, units: a.units, room: a.room },
              b: { courseId: b.courseId, code: b.code, section: b.section, flexible: b.flexible, units: b.units, room: b.room },
              severity: isFlexiblePair ? 'flexible' : 'conflict',
            };
            if (isFlexiblePair) {
              a.hasFlexibleOverlap = true;
              b.hasFlexibleOverlap = true;
              flexibleOverlaps.push(entry);
            } else {
              a.hasHardConflict = true;
              b.hasHardConflict = true;
              hardConflicts.push(entry);
            }
          }
        }
      }

      // Partition into overlapping clusters so non-overlapping items always stay full width
      const clusters = [];
      let cluster = [];
      let clusterEnd = -1;
      dayItems.forEach((item) => {
        if (cluster.length === 0) {
          cluster = [item];
          clusterEnd = item.endMin;
        } else if (item.startMin < clusterEnd) {
          cluster.push(item);
          clusterEnd = Math.max(clusterEnd, item.endMin);
        } else {
          clusters.push(cluster);
          cluster = [item];
          clusterEnd = item.endMin;
        }
      });
      if (cluster.length > 0) clusters.push(cluster);

      clusters.forEach((group) => {
        const laneEnds = [];
        group.forEach((item) => {
          let lane = laneEnds.findIndex((endMin) => endMin <= item.startMin);
          if (lane === -1) {
            lane = laneEnds.length;
            laneEnds.push(item.endMin);
          } else {
            laneEnds[lane] = item.endMin;
          }
          item.laneIndex = lane;
        });
        const totalLanes = Math.max(1, laneEnds.length);
        group.forEach((item) => {
          item.laneCount = totalLanes;
        });
      });
    });

    // Auto-fit hour bounds (default 08:00 - 17:00 when empty)
    let startHour = 8;
    let endHour = 17;
    if (flat.length > 0) {
      const minStart = Math.min(...flat.map((s) => s.startMin));
      const maxEnd = Math.max(...flat.map((s) => s.endMin));
      startHour = Math.max(6, Math.min(8, Math.floor(minStart / 60)));
      endHour = Math.min(22, Math.max(startHour + 6, Math.ceil(maxEnd / 60)));
    }

    const academicUnits = list.reduce((sum, c) => sum + (Number(c.units) > 0 ? Number(c.units) : 0), 0);
    const nonAcademicCourses = list.filter((c) => Number(c.units) === 0 || c.flexible).length;
    const onlineSessions = flat.filter((s) => s.isOnline).length;
    const onsiteSessions = flat.filter((s) => !s.isOnline).length;

    return {
      gridDays,
      startHour,
      endHour,
      placedSessions: flat,
      hardConflicts,
      flexibleOverlaps,
      stats: {
        courseCount: list.length,
        sessionCount: flat.length,
        academicUnits,
        nonAcademicCourses,
        onlineSessions,
        onsiteSessions,
      },
    };
  }

  function escapeIcsText(text) {
    return String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  function formatIcsDateTime(dateObj, minutesFromMidnight) {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const hh = String(Math.floor(minutesFromMidnight / 60)).padStart(2, '0');
    const mi = String(minutesFromMidnight % 60).padStart(2, '0');
    return `${yyyy}${mm}${dd}T${hh}${mi}00`;
  }

  function generateIcs(state, options = {}) {
    const includeFlexible = options.includeFlexible !== false;
    const termStartStr = options.termStart || '2027-01-04';
    const termEndStr = options.termEnd || '2027-04-17';

    const startBase = new Date(`${termStartStr}T00:00:00`);
    const safeStart = Number.isNaN(startBase.getTime()) ? new Date(2027, 0, 4) : startBase;
    const untilClean = termEndStr.replace(/-/g, '') + 'T235959';

    // Map JS getDay() (0=Sun..6=Sat) to our MON=1..SAT=6
    const dayToJs = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 };
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DLSU Class Schedule Generator//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${escapeIcsText(state.classLabel ? `DLSU Schedule - ${state.classLabel}` : 'DLSU Class Schedule')}`,
      'X-WR-TIMEZONE:Asia/Manila',
    ];

    (state.courses || []).forEach((course) => {
      if (!includeFlexible && course.flexible) return;
      (course.sessions || []).forEach((session, idx) => {
        const dayMeta = DAY_BY_KEY[session.day];
        if (!dayMeta || session.endMin <= session.startMin) return;

        // Advance from safeStart to the first occurrence of this weekday
        const firstDate = new Date(safeStart.getTime());
        const diff = (dayToJs[session.day] - firstDate.getDay() + 7) % 7;
        firstDate.setDate(firstDate.getDate() + diff);

        const summary = course.section ? `${course.code} (${course.section})` : course.code;
        const descParts = [];
        if (course.title) descParts.push(course.title);
        if (course.type) descParts.push(`Type: ${course.type}`);
        descParts.push(`Units: ${course.units}`);
        if (course.flexible) descParts.push('Note: Non-blocking DLSU seminar/formation course');

        lines.push('BEGIN:VEVENT');
        lines.push(`UID:${course.id}-${session.id || idx}@dlsu-schedule.local`);
        lines.push(`DTSTAMP:${nowStamp}`);
        lines.push(`DTSTART;TZID=Asia/Manila:${formatIcsDateTime(firstDate, session.startMin)}`);
        lines.push(`DTEND;TZID=Asia/Manila:${formatIcsDateTime(firstDate, session.endMin)}`);
        lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${dayMeta.ics};UNTIL=${untilClean}`);
        lines.push(`SUMMARY:${escapeIcsText(summary)}`);
        lines.push(`LOCATION:${escapeIcsText(session.isOnline ? 'Online' : (session.room || 'TBA'))}`);
        lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
        lines.push('END:VEVENT');
      });
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  function formatPlainTextSummary(state, analysis, use24h = false) {
    const out = [];
    const header = [
      'DLSU CLASS SCHEDULE',
      state.studentName ? `Name: ${state.studentName}` : '',
      state.classLabel ? `Class/Term: ${state.classLabel}` : '',
    ].filter(Boolean);
    out.push(header.join(' | '));
    out.push(`Courses: ${analysis.stats.courseCount} | Academic Units: ${analysis.stats.academicUnits} | Hard Conflicts: ${analysis.hardConflicts.length}`);
    out.push('');

    analysis.gridDays.forEach((dayKey) => {
      const items = analysis.placedSessions
        .filter((s) => s.day === dayKey)
        .sort((a, b) => a.startMin - b.startMin);
      if (!items.length) return;
      out.push(DAY_BY_KEY[dayKey].label);
      items.forEach((item) => {
        const tag = item.flexible ? ' [Flexible]' : '';
        const sec = item.section ? ` (${item.section})` : '';
        out.push(`  ${formatTimeRange(item.startMin, item.endMin, use24h)}  ${item.code}${sec} - ${item.room}${tag}`);
      });
    });

    if (state.notes && state.notes.trim()) {
      out.push('');
      out.push(`NOTES: ${state.notes.trim()}`);
    }
    return out.join('\n');
  }

  const SAMPLE_ARCHERSHUB_TEXT = [
    'CCAPDEV\tWEB APPLICATION DEVELOPMENT\tLecture and Laboratory\t3\tS07\t[ FRIDAY - 02:30 PM - 04:00 PM - Room Name : G304B - ] | [ TUESDAY - 12:45 PM - 02:15 PM - Room Name : Online - ]',
    'CCDSTRU\tDISCRETE STRUCTURES\tLecture\t3\tS05\t[ MONDAY - 11:00 AM - 12:30 PM - Room Name : G204 - ] | [ THURSDAY - 11:00 AM - 12:30 PM - Room Name : G201 - ]',
    'ISSCRTY\tINFORMATION SECURITY\tLecture\t3\tS02\t[ MONDAY - 02:30 PM - 04:00 PM - Room Name : G206 - ] | [ THURSDAY - 02:30 PM - 04:00 PM - Room Name : G206 - ]',
    'ISSTRMA\tIT STRATEGIC MANAGEMENT\tLecture\t3\tS02\t[ FRIDAY - 09:15 AM - 10:45 AM - Room Name : G208 - ] | [ TUESDAY - 09:15 AM - 10:45 AM - Room Name : Online - ]',
    'LASARE3\tLASALLIAN RECOLLECTION 3\tSeminar / Workshop\t0\tC57\t[ WEDNESDAY - 03:15 PM - 04:15 PM - Room Name : Y407 - ]',
    'LCLSTWO\tLASALLIAN STUDIES 2\tLecture\t1\tY21\t[ MONDAY - 07:30 AM - 09:30 AM - Room Name : Online - ]',
    'SAS3000\tSTUDENT AFFAIRS SERVICES 3000 (CAREER DEVELOPMENT)\tSeminar / Workshop\t0\tC71\t[ WEDNESDAY - 02:30 PM - 04:00 PM - Room Name : Online - ]',
  ].join('\n');

  function createSampleCourses() {
    return parseArchersHubText(SAMPLE_ARCHERSHUB_TEXT);
  }

  return {
    APP_VERSION,
    DLSU_GREENS,
    MULTI_COLORS,
    ALL_SWATCHES,
    GREEN_COLOR_ORDER,
    DEFAULT_COLOR_ORDER,
    MULTI_COLOR_ORDER,
    buildCustomSwatch,
    getSwatchForCourse,
    DAYS,
    DAY_BY_KEY,
    isDefaultFlexibleCourse,
    normalizeOcrTimeToken,
    parseTimeToMinutes,
    formatMinutes,
    formatTimeRange,
    normalizeRoom,
    normalizeSection,
    createSession,
    createCourse,
    extractSessionsFromScheduleText,
    parseArchersHubText,
    parseArchersHubOcrWords,
    analyzeSchedule,
    generateIcs,
    formatPlainTextSummary,
    SAMPLE_ARCHERSHUB_TEXT,
    createSampleCourses,
  };
});
