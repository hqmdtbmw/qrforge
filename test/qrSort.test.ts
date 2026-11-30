import test from "node:test";
import assert from "node:assert/strict";
import {
  parseQrSortKey,
  qrCreatedAtMs,
  qrScanCount,
  sortQrs,
  type SortableQr,
} from "../src/lib/qrSort.ts";

// A stand-in for a Firestore Timestamp, which is what createdAt is in
// the real rows. It only needs the toDate method the helper reads.
function timestamp(date: string) {
  return { toDate: () => new Date(date) };
}

const codes: SortableQr[] = [
  { createdAt: timestamp("2026-11-28T10:00:00Z"), name: "Menu", stats: { totalScans: 5 } },
  { createdAt: timestamp("2026-11-30T10:00:00Z"), name: "apple", stats: { totalScans: 20 } },
  { createdAt: timestamp("2026-11-29T10:00:00Z"), name: "Banana", stats: { totalScans: 12 } },
];

test("parseQrSortKey keeps a known sort and falls back to newest", () => {
  assert.equal(parseQrSortKey("oldest"), "oldest");
  assert.equal(parseQrSortKey("name"), "name");
  assert.equal(parseQrSortKey("scans"), "scans");
  assert.equal(parseQrSortKey("newest"), "newest");
  assert.equal(parseQrSortKey(null), "newest");
  assert.equal(parseQrSortKey(undefined), "newest");
  assert.equal(parseQrSortKey("whatever"), "newest");
});

test("qrCreatedAtMs reads every shape createdAt arrives in", () => {
  assert.equal(qrCreatedAtMs(timestamp("2026-11-30T10:00:00Z")), Date.parse("2026-11-30T10:00:00Z"));
  assert.equal(qrCreatedAtMs(new Date("2026-11-30T10:00:00Z")), Date.parse("2026-11-30T10:00:00Z"));
  assert.equal(qrCreatedAtMs("2026-11-30T10:00:00Z"), Date.parse("2026-11-30T10:00:00Z"));
  assert.equal(qrCreatedAtMs(1796000000000), 1796000000000);
  assert.equal(qrCreatedAtMs({ seconds: 1796000000 }), 1796000000000);
});

test("qrCreatedAtMs gives up cleanly on a missing or unreadable date", () => {
  assert.equal(qrCreatedAtMs(undefined), null);
  assert.equal(qrCreatedAtMs(null), null);
  assert.equal(qrCreatedAtMs("not a date"), null);
  assert.equal(qrCreatedAtMs({}), null);
  assert.equal(qrCreatedAtMs(true), null);
});

test("qrScanCount reads stats.totalScans and treats a missing count as zero", () => {
  assert.equal(qrScanCount({ stats: { totalScans: 7 } }), 7);
  assert.equal(qrScanCount({}), 0);
  assert.equal(qrScanCount({ stats: null }), 0);
  assert.equal(qrScanCount({ stats: {} }), 0);
  assert.equal(qrScanCount({ stats: { totalScans: null } }), 0);
});

test("newest first puts the latest code first", () => {
  const sorted = sortQrs(codes, "newest");
  assert.deepEqual(sorted.map((c) => c.name), ["apple", "Banana", "Menu"]);
});

test("oldest first puts the earliest code first", () => {
  const sorted = sortQrs(codes, "oldest");
  assert.deepEqual(sorted.map((c) => c.name), ["Menu", "Banana", "apple"]);
});

test("name sorts A to Z without caring about case", () => {
  const sorted = sortQrs(codes, "name");
  assert.deepEqual(sorted.map((c) => c.name), ["apple", "Banana", "Menu"]);
});

test("most scanned puts the busiest code first", () => {
  const sorted = sortQrs(codes, "scans");
  assert.deepEqual(sorted.map((c) => c.name), ["apple", "Banana", "Menu"]);
});

test("a code with no date sorts last either way round", () => {
  const withMissing: SortableQr[] = [
    ...codes,
    { name: "No date", stats: { totalScans: 99 } },
  ];
  assert.deepEqual(sortQrs(withMissing, "newest").map((c) => c.name), [
    "apple",
    "Banana",
    "Menu",
    "No date",
  ]);
  assert.deepEqual(sortQrs(withMissing, "oldest").map((c) => c.name), [
    "Menu",
    "Banana",
    "apple",
    "No date",
  ]);
});

test("a code with no scan count sorts as zero scans", () => {
  const withMissing: SortableQr[] = [
    { name: "Unscanned", stats: null },
    { name: "Busy", stats: { totalScans: 3 } },
  ];
  assert.deepEqual(sortQrs(withMissing, "scans").map((c) => c.name), [
    "Busy",
    "Unscanned",
  ]);
});

test("equal names and equal scan counts keep the order they arrived in", () => {
  const tied: SortableQr[] = [
    { createdAt: timestamp("2026-11-30T10:00:00Z"), name: "Same", stats: { totalScans: 4 } },
    { createdAt: timestamp("2026-11-30T10:00:00Z"), name: "same", stats: { totalScans: 4 } },
    { createdAt: timestamp("2026-11-30T10:00:00Z"), name: "SAME", stats: { totalScans: 4 } },
  ];
  assert.deepEqual(sortQrs(tied, "name").map((c) => c.createdAt), tied.map((c) => c.createdAt));
  assert.equal(sortQrs(tied, "scans").length, 3);
});

test("equal dates keep the order they arrived in", () => {
  const tied: SortableQr[] = [
    { createdAt: timestamp("2026-11-30T10:00:00Z"), name: "First in" },
    { createdAt: timestamp("2026-11-30T10:00:00Z"), name: "Second in" },
  ];
  assert.deepEqual(sortQrs(tied, "newest").map((c) => c.name), ["First in", "Second in"]);
  assert.deepEqual(sortQrs(tied, "oldest").map((c) => c.name), ["First in", "Second in"]);
});

test("sorting hands back a new array and leaves the input alone", () => {
  const before = [...codes];
  const sorted = sortQrs(codes, "name");
  assert.notEqual(sorted, codes);
  assert.deepEqual(codes, before);
  assert.deepEqual(sorted.map((c) => c.name), ["apple", "Banana", "Menu"]);
});

test("sorting an empty list gives an empty list", () => {
  assert.deepEqual(sortQrs([], "newest"), []);
});
