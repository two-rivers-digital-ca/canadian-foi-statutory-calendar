import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateFoiDeadline,
  easterSunday,
  getHolidaysForYear,
  victoriaDay,
} from "../src/index.js";

test("Easter Sunday and Victoria Day match official Canadian calendar dates", () => {
  assert.equal(easterSunday(2026), "2026-04-05");
  assert.equal(easterSunday(2027), "2027-03-28");
  assert.equal(victoriaDay(2026), "2026-05-18");
  assert.equal(victoriaDay(2027), "2027-05-24");
});

test("Ontario MFIPPA/FIPPA post-July 2026 calculates 45 business days skipping s. 88 holidays", () => {
  const res = calculateFoiDeadline({
    jurisdiction: "on-post2026",
    receivedDate: "2026-12-15",
  });
  assert.equal(res.unit, "business");
  assert.equal(res.countedDays, 45);
  assert.equal(res.dueDate, "2027-02-22");
  assert.equal(res.holidaysSkipped.length, 4);
  assert.deepEqual(
    res.holidaysSkipped.map((h) => h.name),
    ["Christmas Day", "Boxing Day (observed)", "New Year's Day", "Family Day (ON)"],
  );
});

test("Federal ATIP 30-day calendar clock rolls forward when landing on weekend or holiday", () => {
  const res = calculateFoiDeadline({
    jurisdiction: "fed-atip",
    receivedDate: "2026-09-01",
  });
  // Oct 1, 2026 is a Thursday (30 calendar days after Sep 1)
  assert.equal(res.dueDate, "2026-10-01");
  assert.equal(res.rolledFromNonBusinessDay, false);

  // Aug 31 + 30 days = Sep 30 (National Day for Truth and Reconciliation) -> rolls to Oct 1
  const rolled = calculateFoiDeadline({
    jurisdiction: "fed-atip",
    receivedDate: "2026-08-31",
  });
  assert.equal(rolled.dueDate, "2026-10-01");
  assert.equal(rolled.rolledFromNonBusinessDay, true);
});

test("Manitoba FIPPA includes Louis Riel Day, Terry Fox Day, and Orange Shirt Day", () => {
  const holidays = getHolidaysForYear(2026, "mb-fippa");
  assert.equal(holidays.get("2026-02-16"), "Louis Riel Day (MB)");
  assert.equal(holidays.get("2026-08-03"), "Terry Fox Day (MB)");
  assert.equal(holidays.get("2026-09-30"), "Orange Shirt Day (MB)");
});

test("BC FOIPPA counts 30 business days plus extensions", () => {
  const res = calculateFoiDeadline({
    jurisdiction: "bc-fippa",
    receivedDate: "2026-07-02",
    extensionDays: 30,
  });
  assert.equal(res.unit, "business");
  assert.equal(res.countedDays, 60);
  assert.ok(res.dueDate > "2026-09-20");
});
