import test from "node:test";
import assert from "node:assert/strict";
import {
  scanDate,
  filterScansByDateRange,
  trendByDay,
  countByDevice,
  topLocations,
  topBrowsers,
  hourlyCounts,
  countByOs,
  csvCell,
  scansToCsv,
  scansCsvFilename,
  type ScanLike,
} from "../src/lib/analytics.ts";

// A Firestore Timestamp stand-in, the shape the dashboard really gets.
const stamp = (iso: string) => ({ toDate: () => new Date(iso) });
const scan = (iso: string, extra: Partial<ScanLike> = {}): ScanLike => ({
  timestamp: stamp(iso),
  ...extra,
});

test("scanDate reads a Firestore timestamp", () => {
  assert.deepEqual(scanDate(scan("2026-11-28T10:00:00")), new Date("2026-11-28T10:00:00"));
});

test("scanDate reads a plain Date too", () => {
  assert.deepEqual(scanDate({ timestamp: new Date("2026-11-28T10:00:00") }), new Date("2026-11-28T10:00:00"));
});

test("scanDate gives back null when there is no date to read", () => {
  assert.equal(scanDate({}), null);
  assert.equal(scanDate({ timestamp: null }), null);
  assert.equal(scanDate({ timestamp: new Date("not a date") }), null);
  assert.equal(scanDate({ timestamp: { toDate: () => new Date("not a date") } }), null);
});

test("a scan in the morning of the last day is kept", () => {
  const scans = [scan("2026-11-28T10:00:00")];
  const kept = filterScansByDateRange(scans, new Date("2026-11-26"), new Date("2026-11-28"));
  assert.equal(kept.length, 1);
});

test("a scan at the end of the last day is kept too", () => {
  const scans = [scan("2026-11-28T23:59:00")];
  const kept = filterScansByDateRange(scans, new Date("2026-11-26"), new Date("2026-11-28"));
  assert.equal(kept.length, 1);
});

test("a scan just past midnight after the last day is dropped", () => {
  const scans = [scan("2026-11-29T00:00:30")];
  const kept = filterScansByDateRange(scans, new Date("2026-11-26"), new Date("2026-11-28"));
  assert.equal(kept.length, 0);
});

test("a scan before the first day is dropped", () => {
  const scans = [scan("2026-11-25T23:59:00")];
  const kept = filterScansByDateRange(scans, new Date("2026-11-26"), new Date("2026-11-28"));
  assert.equal(kept.length, 0);
});

test("a scan at midnight on the first day is kept", () => {
  const scans = [scan("2026-11-26T00:00:00")];
  const kept = filterScansByDateRange(scans, new Date("2026-11-26"), new Date("2026-11-28"));
  assert.equal(kept.length, 1);
});

test("a scan with no date is kept, like the dashboard always did", () => {
  const scans = [{}];
  const kept = filterScansByDateRange(scans, new Date("2026-11-26"), new Date("2026-11-28"));
  assert.equal(kept.length, 1);
});

test("the trend counts each day and shows empty days as zero", () => {
  const scans = [
    scan("2026-11-26T09:00:00"),
    scan("2026-11-26T18:00:00"),
    scan("2026-11-28T12:00:00"),
  ];
  assert.deepEqual(trendByDay(scans, new Date("2026-11-26"), new Date("2026-11-28")), [
    { date: "Nov 26", scans: 2 },
    { date: "Nov 27", scans: 0 },
    { date: "Nov 28", scans: 1 },
  ]);
});

test("the trend does not count a scan outside the range", () => {
  const scans = [scan("2026-11-25T12:00:00"), scan("2026-11-29T12:00:00")];
  assert.deepEqual(trendByDay(scans, new Date("2026-11-26"), new Date("2026-11-28")), [
    { date: "Nov 26", scans: 0 },
    { date: "Nov 27", scans: 0 },
    { date: "Nov 28", scans: 0 },
  ]);
});

test("devices are counted by type", () => {
  const scans = [
    scan("2026-11-28T10:00:00", { device: { type: "mobile" } }),
    scan("2026-11-28T11:00:00", { device: { type: "mobile" } }),
    scan("2026-11-28T12:00:00", { device: { type: "desktop" } }),
  ];
  assert.deepEqual(countByDevice(scans), [
    { name: "mobile", value: 2 },
    { name: "desktop", value: 1 },
  ]);
});

test("a scan with no device info counts as desktop", () => {
  assert.deepEqual(countByDevice([scan("2026-11-28T10:00:00")]), [{ name: "desktop", value: 1 }]);
  assert.deepEqual(countByDevice([scan("2026-11-28T10:00:00", { device: {} })]), [
    { name: "desktop", value: 1 },
  ]);
});

test("locations are most first and capped at five", () => {
  const scans = [
    scan("2026-11-28T10:00:00", { location: { country: "Nigeria" } }),
    scan("2026-11-28T10:00:00", { location: { country: "Nigeria" } }),
    scan("2026-11-28T10:00:00", { location: { country: "Ghana" } }),
    scan("2026-11-28T10:00:00", { location: { country: "Kenya" } }),
    scan("2026-11-28T10:00:00", { location: { country: "Egypt" } }),
    scan("2026-11-28T10:00:00", { location: { country: "India" } }),
    scan("2026-11-28T10:00:00", { location: { country: "Brazil" } }),
  ];
  const top = topLocations(scans);
  assert.equal(top.length, 5);
  assert.deepEqual(top[0], { name: "Nigeria", value: 2 });
});

test("a scan with no country counts as Unknown", () => {
  assert.deepEqual(topLocations([scan("2026-11-28T10:00:00")]), [{ name: "Unknown", value: 1 }]);
});

test("browsers are most first and capped at five", () => {
  const scans = [
    scan("2026-11-28T10:00:00", { device: { browser: "Chrome" } }),
    scan("2026-11-28T10:00:00", { device: { browser: "Chrome" } }),
    scan("2026-11-28T10:00:00", { device: { browser: "Firefox" } }),
  ];
  assert.deepEqual(topBrowsers(scans), [
    { name: "Chrome", value: 2 },
    { name: "Firefox", value: 1 },
  ]);
});

test("a scan with no browser counts as Unknown", () => {
  assert.deepEqual(topBrowsers([scan("2026-11-28T10:00:00")]), [{ name: "Unknown", value: 1 }]);
});

test("hourly counts cover all 24 hours and land on the right hour", () => {
  const scans = [
    scan("2026-11-28T00:15:00"),
    scan("2026-11-28T09:00:00"),
    scan("2026-11-28T09:30:00"),
    scan("2026-11-28T23:45:00"),
  ];
  const hours = hourlyCounts(scans);
  assert.equal(hours.length, 24);
  assert.deepEqual(hours[0], { hour: "0:00", scans: 1 });
  assert.deepEqual(hours[9], { hour: "9:00", scans: 2 });
  assert.deepEqual(hours[23], { hour: "23:00", scans: 1 });
  assert.deepEqual(hours[12], { hour: "12:00", scans: 0 });
});

test("hourly counts skip a scan with no date", () => {
  const hours = hourlyCounts([{}]);
  assert.equal(hours.length, 24);
  assert.ok(hours.every((h) => h.scans === 0));
});

test("operating systems are counted, missing ones are Unknown", () => {
  const scans = [
    scan("2026-11-28T10:00:00", { device: { os: "Android" } }),
    scan("2026-11-28T10:00:00", { device: { os: "Android" } }),
    scan("2026-11-28T10:00:00", { device: { os: "iOS" } }),
    scan("2026-11-28T10:00:00"),
  ];
  assert.deepEqual(countByOs(scans), [
    { name: "Android", value: 2 },
    { name: "iOS", value: 1 },
    { name: "Unknown", value: 1 },
  ]);
});

test("a plain csv cell is left alone", () => {
  assert.equal(csvCell("Chrome"), "Chrome");
  assert.equal(csvCell(""), "");
});

test("a csv cell with a comma or a line break gets quoted", () => {
  assert.equal(csvCell("Lagos, Nigeria"), '"Lagos, Nigeria"');
  assert.equal(csvCell("line one\nline two"), '"line one\nline two"');
});

test("a quote inside a csv cell is doubled and the cell is quoted", () => {
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
});

test("the scans csv has the right header and one row per scan", () => {
  const scans = [
    scan("2026-11-28T10:00:00", {
      device: { type: "mobile", browser: "Chrome", os: "Android" },
      location: { city: "Lagos", country: "Nigeria" },
    }),
    scan("2026-11-28T11:30:00", {
      device: { type: "desktop", browser: "Firefox", os: "Windows" },
      location: { country: "Ghana" },
    }),
  ];
  const csv = scansToCsv(scans, "My Menu");
  const lines = csv.split("\n").filter((line) => line.length > 0);
  assert.equal(lines[0], "Date,Code,Device,Browser,OS,Location");
  assert.equal(lines[1], '2026-11-28 10:00,My Menu,mobile,Chrome,Android,"Lagos, Nigeria"');
  assert.equal(lines[2], "2026-11-28 11:30,My Menu,desktop,Firefox,Windows,Ghana");
  assert.equal(lines.length, 3);
});

test("a scan with no date leaves the date cell blank in the csv", () => {
  const csv = scansToCsv([{}], "My Menu");
  const lines = csv.split("\n").filter((line) => line.length > 0);
  assert.equal(lines[1], ",My Menu,desktop,Unknown,Unknown,Unknown");
});

test("an empty scan list still gives a csv with just the header", () => {
  assert.equal(scansToCsv([], "My Menu"), "Date,Code,Device,Browser,OS,Location\n");
});

test("the csv filename carries the code name and the date range", () => {
  const name = scansCsvFilename("My Menu!", new Date("2026-11-23"), new Date("2026-11-29"));
  assert.equal(name, "qrforge-scans-my-menu-2026-11-23-to-2026-11-29.csv");
});

test("the csv filename falls back when the code has no name to use", () => {
  const name = scansCsvFilename("!!!", new Date("2026-11-23"), new Date("2026-11-29"));
  assert.equal(name, "qrforge-scans-qr-code-2026-11-23-to-2026-11-29.csv");
});
