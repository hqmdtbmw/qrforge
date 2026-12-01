import test from "node:test";
import assert from "node:assert/strict";
import {
  gtinCheckDigit,
  isValidGtin,
  padGtin14,
  isValidGs1Date,
  buildGs1DigitalLink,
  parseGs1DigitalLink,
  gs1SunriseReadiness,
} from "../src/lib/gs1.ts";

test("the check digit for a known GTIN-13", () => {
  assert.equal(gtinCheckDigit("400638133393"), 1);
  assert.equal(gtinCheckDigit("590123412345"), 7);
});

test("valid GTINs pass, wrong check digits fail", () => {
  assert.equal(isValidGtin("4006381333931"), true);
  assert.equal(isValidGtin("5901234123457"), true);
  assert.equal(isValidGtin("4006381333932"), false);
  assert.equal(isValidGtin("123"), false);
  assert.equal(isValidGtin("400638133393"), false);
  assert.equal(isValidGtin(""), false);
});

test("GTIN-8, GTIN-12 and GTIN-14 lengths are accepted", () => {
  assert.equal(isValidGtin("96385074"), true);
  assert.equal(isValidGtin("012345678905"), true);
  assert.equal(isValidGtin("10012345678902"), true);
});

test("a GTIN is padded to 14 digits in the link, as the standard requires", () => {
  assert.equal(padGtin14("4006381333931"), "04006381333931");
  assert.equal(padGtin14("5901234123457"), "05901234123457");
  assert.equal(padGtin14("96385074"), "00000096385074");
  assert.equal(padGtin14("10012345678902"), "10012345678902");
});

test("a plain GTIN builds a GS1 Digital Link with a 14-digit GTIN", () => {
  const link = buildGs1DigitalLink({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
  });
  assert.equal(link.url, "https://id.example-brand.com/01/04006381333931");
  assert.equal(link.gtin, "04006381333931");
});

test("batch and serial go in the path, in the fixed order 10 then 21", () => {
  const link = buildGs1DigitalLink({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
    serial: "SN123",
    batch: "LOT42",
  });
  assert.equal(
    link.url,
    "https://id.example-brand.com/01/04006381333931/10/LOT42/21/SN123"
  );
});

test("the expiry date goes in the query string, never in the path", () => {
  const link = buildGs1DigitalLink({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
    serial: "SN123",
    batch: "LOT42",
    expiry: "271231",
  });
  assert.equal(
    link.url,
    "https://id.example-brand.com/01/04006381333931/10/LOT42/21/SN123?17=271231"
  );
  assert.ok(!link.url.includes("/17/"));
});

test("production and best before dates are query attributes too", () => {
  const link = buildGs1DigitalLink({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
    productionDate: "260101",
    bestBefore: "271231",
  });
  assert.equal(
    link.url,
    "https://id.example-brand.com/01/04006381333931?11=260101&15=271231"
  );
});

test("a consumer product variant goes first in the path, before batch", () => {
  const link = buildGs1DigitalLink({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
    cpv: "2A",
    batch: "LOT42",
  });
  assert.equal(
    link.url,
    "https://id.example-brand.com/01/04006381333931/22/2A/10/LOT42"
  );
});

test("a batch with spaces and slashes is encoded, not broken", () => {
  const link = buildGs1DigitalLink({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
    batch: "LOT 42/A",
  });
  assert.equal(
    link.url,
    "https://id.example-brand.com/01/04006381333931/10/LOT%2042%2FA"
  );
});

test("a bad GTIN is refused before a code is ever made", () => {
  assert.throws(
    () => buildGs1DigitalLink({ domain: "id.example.com", gtin: "4006381333932" }),
    /Invalid GTIN/
  );
});

test("a missing domain is refused", () => {
  assert.throws(
    () => buildGs1DigitalLink({ gtin: "4006381333931" }),
    /needs a domain/
  );
});

test("a bad expiry date is refused", () => {
  assert.throws(
    () =>
      buildGs1DigitalLink({
        domain: "id.example.com",
        gtin: "4006381333931",
        expiry: "271332",
      }),
    /Expiry/
  );
});

test("GS1 dates accept day 00, the end of the month", () => {
  assert.equal(isValidGs1Date("271200"), true);
  assert.equal(isValidGs1Date("271231"), true);
  assert.equal(isValidGs1Date("271332"), false);
  assert.equal(isValidGs1Date("270230"), false);
  assert.equal(isValidGs1Date("27123"), false);
});

test("a GS1 link parses back to its fields, dates from the query string", () => {
  const fields = parseGs1DigitalLink(
    "https://id.example-brand.com/01/04006381333931/10/LOT42/21/SN123?17=271231"
  );
  assert.ok(fields);
  assert.equal(fields?.domain, "id.example-brand.com");
  assert.equal(fields?.gtin, "04006381333931");
  assert.equal(fields?.batch, "LOT42");
  assert.equal(fields?.expiry, "271231");
  assert.equal(fields?.serial, "SN123");
});

test("a plain link is not a GS1 link", () => {
  assert.equal(parseGs1DigitalLink("https://mdtbmw.com"), null);
  assert.equal(parseGs1DigitalLink("not a url"), null);
  assert.equal(
    parseGs1DigitalLink("https://id.example.com/01/4006381333932"),
    null
  );
});

test("Sunrise readiness passes for a real GTIN and domain", () => {
  const result = gs1SunriseReadiness({
    domain: "id.example-brand.com",
    gtin: "4006381333931",
  });
  assert.equal(result.ready, true);
  assert.deepEqual(result.issues, []);
});

test("Sunrise readiness names every problem, not just the first", () => {
  const result = gs1SunriseReadiness({ domain: "", gtin: "123" });
  assert.equal(result.ready, false);
  assert.equal(result.issues.length, 2);
});
