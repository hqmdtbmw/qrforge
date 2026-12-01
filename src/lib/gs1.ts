// GS1 Digital Link: the QR payload the retail world is moving to.
// GS1 Sunrise 2027 is a voluntary ambition, not a law: the initial
// goal is for retail point-of-sale scanning to be globally capable
// of reading a GTIN from both linear and 2D barcodes by the end of
// 2027, and linear barcodes will coexist with 2D for as long as
// there are uses for them. The same kind of link can carry the EU
// Digital Product Passport; the first hard deadline is the battery
// passport on 18 Feb 2027, and the battery regulation mandates
// ISO/IEC 15459 or equivalent for the identifier, not GS1 Digital
// Link itself. So GS1-first is a market positioning choice, not a
// compliance requirement, and this file says so honestly.
// The rules below follow GS1 Digital Link URI Syntax Release 1.4.1,
// ratified July 2023, read 1 Dec 2026 at
// ref.gs1.org/standards/digital-link/uri-syntax/1.4.1/:
// a GTIN SHALL be a 14-digit string, shorter GTINs get leading
// zeros; key qualifiers live in the path in the order 22, 10, 21;
// data attributes such as expiry 17, production 11 and best
// before 15 SHALL be in the query string as key=value pairs,
// never in the path. An earlier version of this file got both of
// those wrong, and was fixed on 1 Dec 2026 after the primary
// research. This file is pure string work, so the test suite can
// reach it without a browser.

export interface Gs1LinkFields {
  domain?: string;
  gtin?: string;
  cpv?: string;
  serial?: string;
  batch?: string;
  expiry?: string;
  productionDate?: string;
  bestBefore?: string;
}

export interface Gs1Link {
  url: string;
  gtin: string;
}

// The GTIN check digit. Take the digits without the check digit,
// from the right, multiply every second digit by 3 and the rest by 1,
// add them up, and the check digit is what brings the total up to
// the next multiple of 10. A GTIN with a wrong check digit is a typo,
// not a product, so it is refused before a code is ever made.
export function gtinCheckDigit(gtinWithoutCheck: string): number {
  const digits = gtinWithoutCheck.replace(/\D/g, "").split("").map(Number);
  let sum = 0;
  for (let i = digits.length - 1, pos = 1; i >= 0; i--, pos++) {
    sum += pos % 2 === 1 ? digits[i] * 3 : digits[i];
  }
  return (10 - (sum % 10)) % 10;
}

export function isValidGtin(gtin: string): boolean {
  const digits = (gtin || "").replace(/\D/g, "");
  if (![8, 12, 13, 14].includes(digits.length)) return false;
  const body = digits.slice(0, -1);
  const check = Number(digits.slice(-1));
  return gtinCheckDigit(body) === check;
}

// The standard requires a 14-digit GTIN in the link. A GTIN-8, 12
// or 13 is padded on the left with zeros, which does not change the
// product, it only fills the fixed-length field.
export function padGtin14(gtin: string): string {
  return (gtin || "").replace(/\D/g, "").padStart(14, "0");
}

// A GS1 date is YYMMDD. Day 00 means the last day of the month,
// which GS1 allows, so 00 is accepted and any other day must be real.
export function isValidGs1Date(value: string): boolean {
  if (!/^\d{6}$/.test(value || "")) return false;
  const month = Number(value.slice(2, 4));
  const day = Number(value.slice(4, 6));
  if (month < 1 || month > 12) return false;
  if (day === 0) return true;
  if (day > 31) return false;
  if ([4, 6, 9, 11].includes(month) && day > 30) return false;
  if (month === 2 && day > 29) return false;
  return true;
}

function cleanDomain(domain: string): string {
  return (domain || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

// Build a GS1 Digital Link. The GTIN goes first as /01/<14-digit
// GTIN>, then the key qualifiers in the path in the fixed order
// 22 consumer product variant, 10 batch, 21 serial. The dates are
// data attributes, so they go in the query string as 11 production,
// 15 best before and 17 expiry, never in the path. Values are
// percent encoded, because a batch like "LOT 42/A" would otherwise
// break the URL and scan to a dead page.
export function buildGs1DigitalLink(fields: Gs1LinkFields): Gs1Link {
  const gtin = (fields.gtin || "").replace(/\D/g, "");
  if (!isValidGtin(gtin)) {
    throw new Error("Invalid GTIN: check the digits, the last one is a check digit");
  }
  const gtin14 = padGtin14(gtin);
  const domain = cleanDomain(fields.domain || "");
  if (!domain) {
    throw new Error("A GS1 Digital Link needs a domain, for example id.example.com");
  }
  if (fields.expiry && !isValidGs1Date(fields.expiry)) {
    throw new Error("Expiry must be a GS1 date, YYMMDD");
  }
  if (fields.productionDate && !isValidGs1Date(fields.productionDate)) {
    throw new Error("Production date must be a GS1 date, YYMMDD");
  }
  if (fields.bestBefore && !isValidGs1Date(fields.bestBefore)) {
    throw new Error("Best before date must be a GS1 date, YYMMDD");
  }

  let url = `https://${domain}/01/${gtin14}`;
  const pathParts: Array<[string, string]> = [];
  if (fields.cpv) pathParts.push(["22", fields.cpv]);
  if (fields.batch) pathParts.push(["10", fields.batch]);
  if (fields.serial) pathParts.push(["21", fields.serial]);
  for (const [ai, value] of pathParts) {
    url += `/${ai}/${encodeURIComponent(value)}`;
  }
  const queryParts: Array<[string, string]> = [];
  if (fields.productionDate) queryParts.push(["11", fields.productionDate]);
  if (fields.bestBefore) queryParts.push(["15", fields.bestBefore]);
  if (fields.expiry) queryParts.push(["17", fields.expiry]);
  if (queryParts.length > 0) {
    url +=
      "?" +
      queryParts
        .map(([ai, value]) => `${ai}=${encodeURIComponent(value)}`)
        .join("&");
  }
  return { url, gtin: gtin14 };
}

// Read a GS1 Digital Link back apart. Returns null when the URL is
// not a GS1 link at all, so callers can tell a plain link from one
// carrying product data. A GTIN shorter than 14 digits is accepted
// on read and padded, because older links were written that way.
export function parseGs1DigitalLink(url: string): Gs1LinkFields | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length < 2 || segments[0] !== "01") return null;
  const rawGtin = segments[1];
  if (!isValidGtin(rawGtin)) return null;
  const fields: Gs1LinkFields = { domain: parsed.host, gtin: padGtin14(rawGtin) };
  for (let i = 2; i + 1 < segments.length; i += 2) {
    const value = decodeURIComponent(segments[i + 1]);
    if (segments[i] === "22") fields.cpv = value;
    if (segments[i] === "10") fields.batch = value;
    if (segments[i] === "21") fields.serial = value;
  }
  const query = parsed.searchParams;
  if (query.has("11")) fields.productionDate = query.get("11") || "";
  if (query.has("15")) fields.bestBefore = query.get("15") || "";
  if (query.has("17")) fields.expiry = query.get("17") || "";
  return fields;
}

// The Sunrise 2027 readiness check. A code is ready when the GTIN
// is valid, the domain is a real one and not a placeholder, and the
// dates are valid GS1 dates. This checks the link, not the law:
// GS1 Digital Link is not legally mandated, and this function does
// not claim otherwise.
export function gs1SunriseReadiness(fields: Gs1LinkFields): {
  ready: boolean;
  issues: string[];
} {
  const issues: string[] = [];
  if (!isValidGtin(fields.gtin || "")) {
    issues.push("GTIN is missing or its check digit does not add up");
  }
  const domain = cleanDomain(fields.domain || "");
  if (!domain) {
    issues.push("No domain set, the link has nowhere to resolve to");
  } else if (domain === "example.com" || domain.endsWith(".example")) {
    issues.push("Domain is still a placeholder, use the brand's real domain");
  }
  if (fields.expiry && !isValidGs1Date(fields.expiry)) {
    issues.push("Expiry date is not a valid GS1 date (YYMMDD)");
  }
  if (fields.productionDate && !isValidGs1Date(fields.productionDate)) {
    issues.push("Production date is not a valid GS1 date (YYMMDD)");
  }
  if (fields.bestBefore && !isValidGs1Date(fields.bestBefore)) {
    issues.push("Best before date is not a valid GS1 date (YYMMDD)");
  }
  return { ready: issues.length === 0, issues };
}
