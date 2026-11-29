// Download the codes you picked as one zip file, instead of saving them
// one by one. Each file in the zip is the same PNG a single download
// makes, at the same size, so what you get in the zip is what you would
// get downloading that code on its own. The rendering itself lives in
// the Dashboard, which builds the QR the same way the single download
// does, and hands it in here as a small function. This file only worries
// about safe filenames, putting the zip together, and saving it.

import JSZip from "jszip";
// file-saver is a UMD module whose export is the saveAs function itself,
// so a default import is the shape that loads in the browser build and
// in plain Node. The named import the Dashboard uses only works after
// Vite pre-bundles it, and it breaks this file under tsx in tests.
import FileSaver from "file-saver";

export interface ZipCodeInput {
  id: string;
  name: string;
}

export interface ZipFileEntry {
  id: string;
  name: string;
  filename: string;
}

export interface ZipFileData {
  filename: string;
  data: Blob;
}

// A function that renders one code into the PNG bytes for the zip.
// It throws when that code cannot be rendered, and the caller below
// skips that code and says so instead of failing the whole zip.
export type ZipRenderer = (code: ZipCodeInput) => Promise<Blob>;

export function zipDownloadFilename(): string {
  return `qrforge-codes-${Date.now()}.zip`;
}

// Turn a code name into a safe bit of a filename: lowercase, spaces and
// dots become dashes, anything else that is not a letter, a digit or a
// dash goes away, and a name with nothing usable left becomes "code".
// Kept short so very long names do not make an awkward filename.
export function sanitizeZipBasename(name: string): string {
  const cleaned = (name || "")
    .toLowerCase()
    .replace(/[\s._]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  return cleaned || "code";
}

// Give every code its filename, keeping the extension on the end. Two
// codes with the same name get numbered apart, menu.png then menu-2.png,
// so nothing in the zip overwrites anything else.
export function assignZipFilenames(
  codes: ZipCodeInput[],
  extension = "png"
): ZipFileEntry[] {
  const used = new Set<string>();
  return codes.map((code) => {
    const base = sanitizeZipBasename(code.name);
    let filename = `${base}.${extension}`;
    let n = 2;
    while (used.has(filename)) {
      filename = `${base}-${n}.${extension}`;
      n += 1;
    }
    used.add(filename);
    return { id: code.id, name: code.name, filename };
  });
}

// Render every code and gather the files for the zip. A code that fails
// to render is left out and named in `skipped`, so one bad code does not
// lose the rest. With nothing selected, or nothing that renders, there
// is no zip to make, so that is an error, not an empty file.
export async function collectZipFiles(
  codes: ZipCodeInput[],
  render: ZipRenderer
): Promise<{ files: ZipFileData[]; skipped: string[] }> {
  if (codes.length === 0) {
    throw new Error("nothing selected to download");
  }

  const entries = assignZipFilenames(codes);
  const files: ZipFileData[] = [];
  const skipped: string[] = [];

  for (const entry of entries) {
    try {
      const data = await render({ id: entry.id, name: entry.name });
      files.push({ filename: entry.filename, data });
    } catch (error) {
      console.error(`could not render ${entry.name} for the zip:`, error);
      skipped.push(entry.name);
    }
  }

  if (files.length === 0) {
    throw new Error("none of the selected codes could be rendered");
  }

  return { files, skipped };
}

// Put the files into a zip and hand back the blob. Kept apart from the
// save step so tests can read the zip back and check what is in it.
// The bytes go in as an ArrayBuffer, not the Blob itself: JSZip reads
// a Blob through FileReader, which a browser has and plain Node does
// not, while an ArrayBuffer works in both.
export async function buildZipBlob(files: ZipFileData[]): Promise<Blob> {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.filename, await file.data.arrayBuffer());
  }
  return zip.generateAsync({ type: "blob" });
}

// The whole job: render the codes, zip them, save the zip. Returns how
// many made it in and which ones were skipped, so the caller can say so.
export async function downloadCodesAsZip(
  codes: ZipCodeInput[],
  render: ZipRenderer
): Promise<{ filename: string; saved: number; skipped: string[] }> {
  const { files, skipped } = await collectZipFiles(codes, render);
  const blob = await buildZipBlob(files);
  const filename = zipDownloadFilename();
  FileSaver.saveAs(blob, filename);
  return { filename, saved: files.length, skipped };
}
