// The bulk forge list: one QR per line of pasted text, or the first
// column of an uploaded CSV. I keep the parsing here, away from the
// modal, so I can test it in a plain Node run without a browser.

export type BulkQrType = 'link' | 'text';

export interface BulkRow {
  content: string;
  qrType: BulkQrType;
  // A name for the QR, when one is known. It comes from a CSV second
  // column, from a name typed after a comma on the line itself, or
  // from a name remembered for that content from an earlier upload.
  // Rows with no name get "Bulk QR N" from the modal instead.
  name?: string;
}

export interface BulkParseResult {
  rows: BulkRow[];
  // Lines dropped because the same content already appeared earlier.
  duplicates: number;
  // True when the input had more rows than the cap, so the rest were cut.
  truncated: boolean;
}

// Forging is one Firestore write per row, done one after another, so
// a huge paste would sit there for a long time. 500 is plenty.
export const MAX_BULK_ROWS = 500;

// A line is a link when it is a real URL. The old check was just
// startsWith('http'), which called "httpfoo" a link, missed
// "HTTPS://..." in capitals, and missed a bare "example.com".
// Anything I cannot tell is a link stays plain text, which is the
// safe side: a text QR still shows the words, a wrong link QR does not.
export function classifyBulkContent(content: string): BulkQrType {
  const value = content.trim();
  if (!value || value.includes(' ')) return 'text';
  if (/^https?:\/\//i.test(value)) return 'link';
  if (/^www\./i.test(value)) return 'link';
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(:\d+)?(\/\S*)?$/i.test(value)) return 'link';
  return 'text';
}

// Shared tail for both parsers: drop empties, drop repeats, keep the
// first copy, and stop at the cap. Rows keep their input order.
function collectRows(
  items: { content: string; name?: string }[],
): BulkParseResult {
  const rows: BulkRow[] = [];
  const seen = new Set<string>();
  let duplicates = 0;
  let truncated = false;

  for (const item of items) {
    const content = item.content.trim();
    if (!content) continue;
    if (seen.has(content)) {
      duplicates += 1;
      continue;
    }
    if (rows.length >= MAX_BULK_ROWS) {
      truncated = true;
      continue;
    }
    seen.add(content);
    rows.push({
      content,
      qrType: classifyBulkContent(content),
      ...(item.name ? { name: item.name.trim() } : {}),
    });
  }

  return { rows, duplicates, truncated };
}

// The text list: one QR per line, blank lines ignored, Windows line
// endings handled, repeats forged only once.
//
// A line can carry its own name after a comma, the same way a CSV row
// does: "https://example.com, My Site". I only split on the comma when
// the part before it is a link, so a plain text line like
// "hello, world" stays one piece of text and is not chopped in half.
//
// knownNames remembers names by content, usually from a CSV upload.
// It is the fallback for callers that only have the text: a name
// stays with its line when the list is reordered, and a deleted line
// takes its name with it. It cannot survive an edit to the line
// itself, a fixed typo changes the content the name is filed under,
// so the modal tracks names per line instead and parses with
// parseBulkTextWithLineNames. A name typed on the line itself wins
// over a remembered one.
export function parseBulkText(
  input: string,
  knownNames?: ReadonlyMap<string, string>,
): BulkParseResult {
  return parseLines(input.split(/\r?\n/), (_index, content) => knownNames?.get(content));
}

// The same list, but the names arrive one per line, in line order,
// the way the modal keeps them. A blank or unnamed line has
// undefined in its slot, and a name typed after a comma on the line
// itself still wins over the one in the slot.
export function parseBulkTextWithLineNames(
  input: string,
  lineNames: ReadonlyArray<string | undefined>,
): BulkParseResult {
  return parseLines(input.split(/\r?\n/), (index) => lineNames[index]);
}

function parseLines(
  lines: string[],
  nameForLine: (index: number, content: string) => string | undefined,
): BulkParseResult {
  return collectRows(
    lines.map((line, index) => {
      const split = splitInlineName(line);
      const content = split.content.trim();
      return {
        content,
        name: split.name ?? nameForLine(index, content),
      };
    }),
  );
}

// The modal keeps one name per text line, in line order. When the
// user edits the textarea I match the new lines against the old ones
// so each name follows its line: lines that did not change keep their
// name, a line moved up or down keeps its name, a deleted line drops
// its name, and a new line starts with none. A line whose text was
// edited a little, a fixed typo in a URL for example, is matched to
// the old line it looks most like, so the name survives the edit too.
// When most of the list is replaced at once there is nothing sensible
// to match against, so only exact matches carry names then.
export function reconcileLineNames(
  prevLines: string[],
  prevNames: ReadonlyArray<string | undefined>,
  nextLines: string[],
): (string | undefined)[] {
  const nextNames: (string | undefined)[] = new Array(nextLines.length).fill(undefined);
  const prevTrimmed = prevLines.map((line) => line.trim());
  const nextTrimmed = nextLines.map((line) => line.trim());

  // Longest common subsequence of the unchanged lines, in order.
  // This is what makes a reorder and an insert or delete work: the
  // lines that are still there are found wherever they moved to.
  const m = prevTrimmed.length;
  const n = nextTrimmed.length;
  const lengths: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      lengths[i][j] = prevTrimmed[i] === nextTrimmed[j]
        ? lengths[i + 1][j + 1] + 1
        : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }
  const matchedPrev = new Set<number>();
  const matchedNext = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (prevTrimmed[i] === nextTrimmed[j]) {
      matchedPrev.add(i);
      matchedNext.add(j);
      nextNames[j] = prevNames[i];
      i += 1;
      j += 1;
    } else if (lengths[i + 1][j] >= lengths[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }

  // Lines left over on both sides are the edited ones. When there are
  // only a few, pair each new line with the old line it looks most
  // like, so a small edit keeps the name. A wholesale paste leaves
  // too many leftovers to guess at, so those start nameless.
  const freePrev = [...Array(m).keys()].filter((k) => !matchedPrev.has(k) && prevNames[k]);
  const freeNext = [...Array(n).keys()].filter((k) => !matchedNext.has(k));
  if (freePrev.length > 0 && freeNext.length > 0 && freePrev.length <= 32 && freeNext.length <= 32) {
    const pairs: { prev: number; next: number; score: number }[] = [];
    for (const p of freePrev) {
      for (const q of freeNext) {
        const score = lineSimilarity(prevTrimmed[p], nextTrimmed[q]);
        if (score >= 0.6) pairs.push({ prev: p, next: q, score });
      }
    }
    pairs.sort((a, b) => b.score - a.score);
    const usedPrev = new Set<number>();
    const usedNext = new Set<number>();
    for (const pair of pairs) {
      if (usedPrev.has(pair.prev) || usedNext.has(pair.next)) continue;
      usedPrev.add(pair.prev);
      usedNext.add(pair.next);
      nextNames[pair.next] = prevNames[pair.prev];
    }
  }

  return nextNames;
}

function lineSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const longer = Math.max(a.length, b.length);
  if (longer === 0) return 1;
  return 1 - levenshtein(a, b) / longer;
}

function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, k) => k);
  for (let x = 1; x <= a.length; x++) {
    let corner = prev[0];
    prev[0] = x;
    for (let y = 1; y <= b.length; y++) {
      const old = prev[y];
      const cost = a[x - 1] === b[y - 1] ? 0 : 1;
      prev[y] = Math.min(prev[y] + 1, prev[y - 1] + 1, corner + cost);
      corner = old;
    }
  }
  return prev[b.length];
}

// Split "content, name" on the first comma, but only when the content
// part is a link. Anything else keeps the whole line as its content,
// including a trailing comma after a link with no name on it.
function splitInlineName(line: string): { content: string; name?: string } {
  const comma = line.indexOf(',');
  if (comma === -1) return { content: line };
  const before = line.slice(0, comma).trim();
  if (!before || classifyBulkContent(before) !== 'link') return { content: line };
  const after = line.slice(comma + 1).trim();
  return { content: before, ...(after ? { name: after } : {}) };
}

// Build the remembered-names map from parsed rows, so the modal can
// keep names from a CSV upload and hand them back when the list is
// edited. Only rows that actually have a name go in.
export function namesByContent(rows: BulkRow[]): Map<string, string> {
  const names = new Map<string, string>();
  for (const row of rows) {
    if (row.name) names.set(row.content, row.name);
  }
  return names;
}

// One CSV record per line, split into fields. A field in double quotes
// can hold a comma or a line break, and two quotes inside it mean one
// literal quote. The first column is the content, a second column, when
// there is one, is the name for that QR. A first row that reads like a
// header, "content" or "url" and friends, is skipped, not forged.
const CSV_HEADERS = new Set(['content', 'url', 'link', 'text', 'qr', 'name', 'data']);

function parseCsvRecords(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      record.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      record.push(field);
      field = '';
      records.push(record);
      record = [];
    } else {
      field += ch;
    }
  }

  // The last line may not end with a newline. A dangling quote just
  // ends the file, the field keeps what it had.
  if (field !== '' || record.length > 0) {
    record.push(field);
    records.push(record);
  }

  return records;
}

export function parseBulkCsv(text: string): BulkParseResult {
  const records = parseCsvRecords(text);
  const items: { content: string; name?: string }[] = [];

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const first = (record[0] ?? '').trim();
    if (i === 0 && CSV_HEADERS.has(first.toLowerCase())) continue;
    if (!first) continue;
    const name = (record[1] ?? '').trim();
    items.push({ content: first, ...(name ? { name } : {}) });
  }

  return collectRows(items);
}
