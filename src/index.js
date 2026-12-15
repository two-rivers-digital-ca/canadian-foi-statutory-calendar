/**
 * Canadian FOI / ATIP Statutory Holiday & Deadline Calendar Engine
 * Zero dependencies. Uses UTC-noon dates to eliminate DST drift.
 *
 * Interactive web tool: https://tworiversdigital.ca/tools/foi-deadline-calculator
 * Maintained by Two Rivers Digital Inc. (https://tworiversdigital.ca)
 */

function iso(y, m, d) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseIso(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

function toIso(dt) {
  return dt.toISOString().slice(0, 10);
}

export function addCalendarDays(dayIso, n) {
  const dt = parseIso(dayIso);
  dt.setUTCDate(dt.getUTCDate() + n);
  return toIso(dt);
}

export function diffCalendarDays(aIso, bIso) {
  return Math.round((parseIso(bIso) - parseIso(aIso)) / 86400000);
}

function nthWeekday(y, m, weekday, n) {
  const first = new Date(Date.UTC(y, m - 1, 1, 12));
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  return iso(y, m, 1 + offset + (n - 1) * 7);
}

export function easterSunday(y) {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(y, month, day);
}

export function victoriaDay(y) {
  const may24 = new Date(Date.UTC(y, 4, 24, 12));
  const back = (may24.getUTCDay() + 6) % 7;
  return iso(y, 5, 24 - back);
}

function observedWeekday(dateIso) {
  const w = parseIso(dateIso).getUTCDay();
  if (w === 6) return addCalendarDays(dateIso, 2);
  if (w === 0) return addCalendarDays(dateIso, 1);
  return dateIso;
}

export const REGIMES = {
  "on-post2026": {
    name: "Ontario MFIPPA / FIPPA (July 2026+)",
    citation: "MFIPPA s. 19 / FIPPA s. 26 (45 business days)",
    baseDays: 45,
    unit: "business",
    cutoff: "5:00 p.m. Eastern",
    defaultExtensionDays: 45,
  },
  "on-pre2026": {
    name: "Ontario MFIPPA / FIPPA (Pre-July 2026)",
    citation: "Legacy MFIPPA s. 19 / FIPPA s. 26 (30 calendar days)",
    baseDays: 30,
    unit: "calendar",
    cutoff: "5:00 p.m. Eastern",
    defaultExtensionDays: 30,
  },
  "fed-atip": {
    name: "Federal ATIP (ATIA / Privacy Act)",
    citation: "Access to Information Act s. 7 / Privacy Act s. 14",
    baseDays: 30,
    unit: "calendar",
    cutoff: "End of business day",
    defaultExtensionDays: 30,
  },
  "mb-fippa": {
    name: "Manitoba FIPPA",
    citation: "FIPPA s. 11(1) & s. 15 (45 calendar days)",
    baseDays: 45,
    unit: "calendar",
    cutoff: "End of business day (Central)",
    defaultExtensionDays: 30,
  },
  "sk-lafoip": {
    name: "Saskatchewan FOIP / LAFOIP",
    citation: "FOIP s. 7 / LAFOIP s. 7 (30 calendar days)",
    baseDays: 30,
    unit: "calendar",
    cutoff: "End of business day (CST)",
    defaultExtensionDays: 30,
  },
  "bc-fippa": {
    name: "British Columbia FOIPPA",
    citation: "FOIPPA s. 7 & s. 10 (30 business days)",
    baseDays: 30,
    unit: "business",
    cutoff: "End of business day (Pacific)",
    defaultExtensionDays: 30,
  },
  "ab-atia": {
    name: "Alberta FOIP / ATIA",
    citation: "FOIP s. 11 & s. 14 (30 calendar days)",
    baseDays: 30,
    unit: "calendar",
    cutoff: "End of business day (Mountain)",
    defaultExtensionDays: 30,
  },
};

export function getHolidaysForYear(y, jurisdiction) {
  if (!REGIMES[jurisdiction]) {
    throw new Error(`Unsupported jurisdiction: ${jurisdiction}`);
  }
  const map = new Map();
  const put = (d, name) => {
    if (!map.has(d)) map.set(d, name);
  };

  const easter = easterSunday(y);
  const goodFriday = addCalendarDays(easter, -2);
  const easterMonday = addCalendarDays(easter, 1);

  put(observedWeekday(iso(y, 1, 1)), "New Year's Day");
  put(goodFriday, "Good Friday");
  put(victoriaDay(y), "Victoria Day");
  put(observedWeekday(iso(y, 7, 1)), "Canada Day");
  put(nthWeekday(y, 9, 1, 1), "Labour Day");
  put(nthWeekday(y, 10, 1, 2), "Thanksgiving Day");
  put(observedWeekday(iso(y, 12, 25)), "Christmas Day");

  if (jurisdiction === "on-post2026" || jurisdiction === "on-pre2026") {
    // Ontario Legislation Act, 2006 s. 88
    put(nthWeekday(y, 2, 1, 3), "Family Day (ON)");
    put(easterMonday, "Easter Monday");
    put(iso(y, 11, 11), "Remembrance Day");
    const box = iso(y, 12, 26);
    const boxW = parseIso(box).getUTCDay();
    if (boxW === 6) put(iso(y, 12, 28), "Boxing Day (observed)");
    else if (boxW === 0) put(iso(y, 12, 27), "Boxing Day (observed)");
    else put(box, "Boxing Day");
  } else if (jurisdiction === "fed-atip") {
    put(easterMonday, "Easter Monday");
    put(nthWeekday(y, 8, 1, 1), "Civic Holiday");
    put(observedWeekday(iso(y, 9, 30)), "National Day for Truth and Reconciliation");
    put(observedWeekday(iso(y, 11, 11)), "Remembrance Day");
    const dec25w = parseIso(iso(y, 12, 25)).getUTCDay();
    if (dec25w === 5 || dec25w === 6) put(iso(y, 12, 28), "Boxing Day (observed)");
    else if (dec25w === 0) put(iso(y, 12, 27), "Boxing Day (observed)");
    else put(iso(y, 12, 26), "Boxing Day");
  } else if (jurisdiction === "mb-fippa") {
    put(nthWeekday(y, 2, 1, 3), "Louis Riel Day (MB)");
    put(nthWeekday(y, 8, 1, 1), "Terry Fox Day (MB)");
    put(observedWeekday(iso(y, 9, 30)), "Orange Shirt Day (MB)");
    put(observedWeekday(iso(y, 11, 11)), "Remembrance Day");
    put(observedWeekday(iso(y, 12, 26)), "Boxing Day");
  } else if (jurisdiction === "sk-lafoip") {
    put(nthWeekday(y, 2, 1, 3), "Family Day (SK)");
    put(nthWeekday(y, 8, 1, 1), "Saskatchewan Day");
    put(observedWeekday(iso(y, 11, 11)), "Remembrance Day");
  } else if (jurisdiction === "bc-fippa") {
    put(nthWeekday(y, 2, 1, 3), "Family Day (BC)");
    put(nthWeekday(y, 8, 1, 1), "BC Day");
    put(observedWeekday(iso(y, 9, 30)), "National Day for Truth and Reconciliation");
    put(observedWeekday(iso(y, 11, 11)), "Remembrance Day");
    put(observedWeekday(iso(y, 12, 26)), "Boxing Day");
  } else if (jurisdiction === "ab-atia") {
    put(nthWeekday(y, 2, 1, 3), "Family Day (AB)");
    put(nthWeekday(y, 8, 1, 1), "Heritage Day (AB)");
    put(observedWeekday(iso(y, 9, 30)), "National Day for Truth and Reconciliation");
    put(observedWeekday(iso(y, 11, 11)), "Remembrance Day");
    put(observedWeekday(iso(y, 12, 26)), "Boxing Day");
  }

  return map;
}

export function buildHolidayLookup(startIso, jurisdiction) {
  const y = Number(startIso.slice(0, 4));
  const all = new Map();
  for (let yr = y - 1; yr <= y + 2; yr += 1) {
    for (const [d, name] of getHolidaysForYear(yr, jurisdiction)) {
      all.set(d, name);
    }
  }
  return all;
}

export function isBusinessDay(dayIso, holidays) {
  const w = parseIso(dayIso).getUTCDay();
  return w !== 0 && w !== 6 && !holidays.has(dayIso);
}

export function calculateFoiDeadline({
  jurisdiction,
  receivedDate,
  extensionDays = 0,
  feeStopDays = 0,
}) {
  const regime = REGIMES[jurisdiction];
  if (!regime) throw new Error(`Unsupported jurisdiction: ${jurisdiction}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(receivedDate)) {
    throw new Error(`Invalid ISO date (YYYY-MM-DD expected): ${receivedDate}`);
  }

  const holidays = buildHolidayLookup(receivedDate, jurisdiction);
  const totalDays = regime.baseDays + Math.max(0, extensionDays) + Math.max(0, feeStopDays);

  if (regime.unit === "business") {
    let cur = receivedDate;
    let counted = 0;
    const holidaysSkipped = [];
    while (counted < totalDays) {
      cur = addCalendarDays(cur, 1);
      if (holidays.has(cur)) {
        holidaysSkipped.push({ date: cur, name: holidays.get(cur) });
      }
      if (isBusinessDay(cur, holidays)) {
        counted += 1;
      }
    }
    return {
      jurisdiction,
      regime: regime.name,
      citation: regime.citation,
      receivedDate,
      dueDate: cur,
      unit: "business",
      countedDays: totalDays,
      calendarSpanDays: diffCalendarDays(receivedDate, cur),
      rolledFromNonBusinessDay: false,
      holidaysSkipped,
    };
  }

  let target = addCalendarDays(receivedDate, totalDays);
  let rolled = false;
  const holidaysRolled = [];
  while (!isBusinessDay(target, holidays)) {
    rolled = true;
    if (holidays.has(target)) {
      holidaysRolled.push({ date: target, name: holidays.get(target) });
    }
    target = addCalendarDays(target, 1);
  }

  return {
    jurisdiction,
    regime: regime.name,
    citation: regime.citation,
    receivedDate,
    dueDate: target,
    unit: "calendar",
    countedDays: totalDays,
    calendarSpanDays: diffCalendarDays(receivedDate, target),
    rolledFromNonBusinessDay: rolled,
    holidaysSkipped: holidaysRolled,
  };
}
