import test from "node:test";
import assert from "node:assert/strict";
import { getPersistentDeviceId } from "../src/lib/fingerprint.ts";

// A small stand-in for localStorage, since these tests run in node.
function fakeStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
}

test("getPersistentDeviceId makes an id and keeps it for next time", () => {
  (globalThis as any).localStorage = fakeStorage();
  const first = getPersistentDeviceId();
  assert.ok(first.startsWith("dev_"));
  const second = getPersistentDeviceId();
  assert.equal(second, first);
  assert.equal((globalThis as any).localStorage.getItem("qrforge_device_id"), first);
});

test("getPersistentDeviceId reuses an id that is already stored", () => {
  (globalThis as any).localStorage = fakeStorage();
  (globalThis as any).localStorage.setItem("qrforge_device_id", "dev_abc123_xyz");
  assert.equal(getPersistentDeviceId(), "dev_abc123_xyz");
});

test("getPersistentDeviceId gives each fresh device a different id", () => {
  (globalThis as any).localStorage = fakeStorage();
  const first = getPersistentDeviceId();
  (globalThis as any).localStorage = fakeStorage();
  const second = getPersistentDeviceId();
  assert.notEqual(second, first);
});
