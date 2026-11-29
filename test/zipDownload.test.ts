import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {
  sanitizeZipBasename,
  assignZipFilenames,
  collectZipFiles,
  buildZipBlob,
  zipDownloadFilename,
  type ZipCodeInput,
} from "../src/lib/zipDownload.ts";

const codes = (names: string[]): ZipCodeInput[] =>
  names.map((name, i) => ({ id: `id-${i}`, name }));

test("names become lowercase, dashed, plain filenames", () => {
  assert.equal(sanitizeZipBasename("My Menu"), "my-menu");
  assert.equal(sanitizeZipBasename("Café & Bar!"), "caf-bar");
  assert.equal(sanitizeZipBasename("a/b\\c:d"), "abcd");
  assert.equal(sanitizeZipBasename("  spaced   out  "), "spaced-out");
  assert.equal(sanitizeZipBasename("v2.0 final"), "v2-0-final");
});

test("a name with nothing usable left falls back to code", () => {
  assert.equal(sanitizeZipBasename(""), "code");
  assert.equal(sanitizeZipBasename("   "), "code");
  assert.equal(sanitizeZipBasename("!!!"), "code");
});

test("two codes with the same name get numbered apart", () => {
  const out = assignZipFilenames(codes(["Menu", "Menu", "Menu"]));
  assert.deepEqual(
    out.map((e) => e.filename),
    ["menu.png", "menu-2.png", "menu-3.png"]
  );
});

test("names that clean up to the same thing still get numbered apart", () => {
  const out = assignZipFilenames(codes(["Menu!", "Menu", "MENU"]));
  assert.deepEqual(
    out.map((e) => e.filename),
    ["menu.png", "menu-2.png", "menu-3.png"]
  );
});

test("different names stay as they are, and empty names fall back", () => {
  const out = assignZipFilenames(codes(["Shop", "Cafe", "", "   "]));
  assert.deepEqual(
    out.map((e) => e.filename),
    ["shop.png", "cafe.png", "code.png", "code-2.png"]
  );
});

test("the zip actually holds the files it was given, with the right bytes", async () => {
  const input = codes(["Menu", "Menu", "Shop"]);
  const render = async (code: ZipCodeInput) =>
    new Blob([`png bytes for ${code.name} (${code.id})`], { type: "image/png" });

  const { files, skipped } = await collectZipFiles(input, render);
  assert.deepEqual(skipped, []);
  assert.deepEqual(
    files.map((f) => f.filename),
    ["menu.png", "menu-2.png", "shop.png"]
  );

  const blob = await buildZipBlob(files);
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const names = Object.keys(zip.files).sort();
  assert.deepEqual(names, ["menu-2.png", "menu.png", "shop.png"]);

  assert.equal(
    await zip.file("menu.png")!.async("string"),
    "png bytes for Menu (id-0)"
  );
  assert.equal(
    await zip.file("menu-2.png")!.async("string"),
    "png bytes for Menu (id-1)"
  );
  assert.equal(
    await zip.file("shop.png")!.async("string"),
    "png bytes for Shop (id-2)"
  );
});

test("a code that cannot be rendered is skipped, the rest still zip up", async () => {
  const input = codes(["Good one", "Broken one", "Another good one"]);
  const render = async (code: ZipCodeInput) => {
    if (code.name === "Broken one") throw new Error("no svg to draw from");
    return new Blob([`png bytes for ${code.name}`], { type: "image/png" });
  };

  const { files, skipped } = await collectZipFiles(input, render);
  assert.deepEqual(
    files.map((f) => f.filename),
    ["good-one.png", "another-good-one.png"]
  );
  assert.deepEqual(skipped, ["Broken one"]);

  const zip = await JSZip.loadAsync(await (await buildZipBlob(files)).arrayBuffer());
  assert.deepEqual(Object.keys(zip.files).sort(), [
    "another-good-one.png",
    "good-one.png",
  ]);
});

test("nothing selected means no zip, not an empty one", async () => {
  const render = async () => new Blob(["x"], { type: "image/png" });
  await assert.rejects(
    () => collectZipFiles([], render),
    /nothing selected to download/
  );
});

test("buildZipBlob on its own stays permissive, the guard lives in collect", async () => {
  const emptyZip = await JSZip.loadAsync(await (await buildZipBlob([])).arrayBuffer());
  assert.deepEqual(Object.keys(emptyZip.files), []);
});

test("when nothing renders at all the zip is refused too", async () => {
  const render = async () => {
    throw new Error("rendering failed");
  };
  await assert.rejects(
    () => collectZipFiles(codes(["One", "Two"]), render),
    /none of the selected codes could be rendered/
  );
});

test("the zip filename is a plain qrforge-codes name with a timestamp", () => {
  assert.match(zipDownloadFilename(), /^qrforge-codes-\d+\.zip$/);
});
