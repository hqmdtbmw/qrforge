// Sorting the codes on the dashboard. Pure, so it is easy to test: it
// takes the codes as they come from Firestore and hands back a new array
// in the order asked for, leaving the one it was given alone.

export type QrSortKey = "newest" | "oldest" | "name" | "scans";

export const QR_SORT_OPTIONS: { value: QrSortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A to Z" },
  { value: "scans", label: "Most scanned" },
];

export const DEFAULT_QR_SORT: QrSortKey = "newest";

// The shape the sort needs from a code. The dashboard keeps its codes
// as plain objects from Firestore, so this is kept loose on purpose.
export interface SortableQr {
  createdAt?: unknown;
  name?: string | null;
  stats?: { totalScans?: number | null } | null;
}

// Read back what the dashboard saved, falling back to newest first when
// the saved value is missing or something we do not recognise.
export function parseQrSortKey(value: string | null | undefined): QrSortKey {
  if (value === "oldest" || value === "name" || value === "scans") return value;
  return "newest";
}

// Turn a createdAt into milliseconds since the epoch, whatever shape it
// arrived in. Firestore hands us a Timestamp with a toDate method, older
// rows hold an ISO string, and a Date or a plain number shows up too.
// Anything we cannot read, including a missing date, comes back null so
// the caller can push it to the end of the list.
export function qrCreatedAtMs(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isNaN(ms) ? null : ms;
  }
  if (typeof value === "object") {
    const maybeTimestamp = value as { toDate?: unknown; seconds?: unknown };
    if (typeof maybeTimestamp.toDate === "function") {
      const date = (maybeTimestamp.toDate as () => unknown)();
      if (date instanceof Date) {
        const ms = date.getTime();
        return Number.isNaN(ms) ? null : ms;
      }
      return null;
    }
    if (typeof maybeTimestamp.seconds === "number") {
      return maybeTimestamp.seconds * 1000;
    }
    return null;
  }
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? null : ms;
  }
  return null;
}

// How many times a code has been scanned, as the dashboard shows it.
// Codes without stats yet count as zero.
export function qrScanCount(qr: SortableQr): number {
  const scans = qr.stats?.totalScans;
  return typeof scans === "number" && Number.isFinite(scans) ? scans : 0;
}

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function sortQrs<T extends SortableQr>(codes: T[], sortKey: QrSortKey): T[] {
  const indexed = codes.map((code, index) => ({ code, index }));
  indexed.sort((a, b) => {
    let order = 0;
    if (sortKey === "name") {
      order = compareText(
        (a.code.name || "").toLowerCase(),
        (b.code.name || "").toLowerCase()
      );
    } else if (sortKey === "scans") {
      order = qrScanCount(b.code) - qrScanCount(a.code);
    } else {
      const aTime = qrCreatedAtMs(a.code.createdAt);
      const bTime = qrCreatedAtMs(b.code.createdAt);
      if (aTime == null && bTime == null) {
        order = 0;
      } else if (aTime == null) {
        order = 1;
      } else if (bTime == null) {
        order = -1;
      } else {
        order = sortKey === "newest" ? bTime - aTime : aTime - bTime;
      }
    }
    // Ties keep the order the list arrived in, so the sort never
    // shuffles codes that compare equal.
    return order !== 0 ? order : a.index - b.index;
  });
  return indexed.map((entry) => entry.code);
}
