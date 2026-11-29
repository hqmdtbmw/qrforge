import test from "node:test";
import assert from "node:assert/strict";
import {
  utf8ByteLength,
  byteModeCapacity,
  qrContentFits,
  qrTooLongMessage,
} from "../src/lib/qrCapacity.ts";

test("plain ascii is one byte per character", () => {
  assert.equal(utf8ByteLength("hello"), 5);
  assert.equal(utf8ByteLength(""), 0);
  assert.equal(utf8ByteLength("https://qrforge.app"), 19);
});

test("accented characters count two bytes, not one", () => {
  assert.equal(utf8ByteLength("café"), 5);
  assert.equal(utf8ByteLength("naïve"), 6);
  assert.equal(utf8ByteLength("Zürich"), 7);
});

test("emoji count four bytes each", () => {
  assert.equal(utf8ByteLength("🎉"), 4);
  assert.equal(utf8ByteLength("🎉🎉"), 8);
  assert.equal(utf8ByteLength("a🎉é"), 7);
});

test("byte mode capacities are the real version 40 figures", () => {
  assert.equal(byteModeCapacity("L"), 2953);
  assert.equal(byteModeCapacity("M"), 2331);
  assert.equal(byteModeCapacity("Q"), 1663);
  assert.equal(byteModeCapacity("H"), 1273);
});

test("the boundary at level M, the level the app uses by default", () => {
  assert.equal(qrContentFits("a".repeat(2330), "M"), true);
  assert.equal(qrContentFits("a".repeat(2331), "M"), true);
  assert.equal(qrContentFits("a".repeat(2332), "M"), false);
});

test("the boundary moves with the level", () => {
  assert.equal(qrContentFits("a".repeat(1273), "H"), true);
  assert.equal(qrContentFits("a".repeat(1274), "H"), false);
  assert.equal(qrContentFits("a".repeat(2953), "L"), true);
  assert.equal(qrContentFits("a".repeat(2954), "L"), false);
});

test("multi byte characters push the content over sooner", () => {
  // 583 party poppers are 2332 bytes, one over the level M limit.
  assert.equal(qrContentFits("🎉".repeat(582), "M"), true);
  assert.equal(qrContentFits("🎉".repeat(583), "M"), false);
});

test("empty content fits", () => {
  assert.equal(qrContentFits("", "M"), true);
  assert.equal(qrContentFits(""), true);
});

test("no message when the content fits", () => {
  assert.equal(qrTooLongMessage("hello"), null);
  assert.equal(qrTooLongMessage("a".repeat(2331), "M"), null);
  assert.equal(qrTooLongMessage(""), null);
});

test("the message says how far over the limit the content is", () => {
  const message = qrTooLongMessage("a".repeat(2400), "M");
  assert.ok(message);
  assert.match(message, /2,400 bytes/);
  assert.match(message, /2,331/);
  assert.match(message, /level M/);
});
