import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { auth } from "../src/firebase.ts";
import { generateQRDesignSuggestions, suggestQRContent } from "../src/lib/gemini.ts";

// The two wrappers in gemini.ts are the last untested piece of the AI
// suggestion flow. The request building and the reply checks already
// have their own tests, but these two do the token fetch and the actual
// post, and a failure anywhere in that chain has to come back as null
// so the modal can show its error. I stub axios.post and the signed-in
// user here, so no network call and no Firebase project are involved.

type PostCall = [string, unknown, { headers?: Record<string, string> }];

function stubPost(t: TestContext, reply: unknown, failWith?: unknown) {
  const calls: PostCall[] = [];
  t.mock.method(axios, "post", async (url: string, body: unknown, opts: { headers?: Record<string, string> }) => {
    calls.push([url, body, opts]);
    if (failWith !== undefined) throw failWith;
    return { data: reply };
  });
  return calls;
}

function signInAs(t: TestContext, token: string) {
  const user = auth.currentUser;
  (auth as unknown as Record<string, unknown>).currentUser = {
    getIdToken: async () => token,
  };
  t.after(() => {
    (auth as unknown as Record<string, unknown>).currentUser = user;
  });
}

function silenceErrors(t: TestContext) {
  t.mock.method(console, "error", () => {});
}

const goodDesign = {
  fgColor: "#111111",
  bgColor: "#ffffff",
  eyeFrameColor: "#111111",
  eyeInnerColor: "#111111",
  matrixStyle: "dots",
  eyeFrameStyle: "rounded",
  eyeInnerStyle: "dot",
  margin: 8,
};

test("a design suggestion posts the prompt with the user's token and returns the array", async (t) => {
  const calls = stubPost(t, [goodDesign]);
  signInAs(t, "token-123");
  const out = await generateQRDesignSuggestions("a coffee shop loyalty card");
  assert.deepEqual(out, [goodDesign]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "/api/ai/generate-design");
  assert.deepEqual(calls[0][1], { prompt: "a coffee shop loyalty card" });
  assert.deepEqual(calls[0][2].headers, { Authorization: "Bearer token-123" });
});

test("a content suggestion posts the type and context with the user's token", async (t) => {
  const calls = stubPost(t, [{ title: "Work card", content: "BEGIN:VCARD\nFN:Ada Lovelace\nEND:VCARD" }]);
  signInAs(t, "token-123");
  const out = await suggestQRContent("vcard", "Ada Lovelace, software engineer");
  assert.deepEqual(out, [{ title: "Work card", content: "BEGIN:VCARD\nFN:Ada Lovelace\nEND:VCARD" }]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "/api/ai/suggest-content");
  assert.deepEqual(calls[0][1], { type: "vcard", context: "Ada Lovelace, software engineer" });
  assert.deepEqual(calls[0][2].headers, { Authorization: "Bearer token-123" });
});

test("a wrapped reply is unwrapped to just its suggestions array", async (t) => {
  stubPost(t, { suggestions: [goodDesign, { ...goodDesign, fgColor: "#003087" }] });
  signInAs(t, "token-123");
  assert.deepEqual(await generateQRDesignSuggestions("wedding invitations"), [
    goodDesign,
    { ...goodDesign, fgColor: "#003087" },
  ]);
});

test("a reply that is not an array and not a wrapped array gives back null", async (t) => {
  stubPost(t, { designs: [goodDesign] });
  signInAs(t, "token-123");
  silenceErrors(t);
  assert.equal(await generateQRDesignSuggestions("wedding invitations"), null);
  assert.equal(await suggestQRContent("vcard", "Ada Lovelace"), null);
});

test("no signed-in user sends no authorization header", async (t) => {
  const calls = stubPost(t, [goodDesign]);
  const out = await generateQRDesignSuggestions("a coffee shop loyalty card");
  assert.deepEqual(out, [goodDesign]);
  assert.deepEqual(calls[0][2].headers, {});
});

test("a failed request gives back null instead of throwing", async (t) => {
  stubPost(t, null, new Error("network down"));
  signInAs(t, "token-123");
  silenceErrors(t);
  assert.equal(await generateQRDesignSuggestions("a coffee shop loyalty card"), null);
  assert.equal(await suggestQRContent("vcard", "Ada Lovelace"), null);
});

test("a token fetch that fails gives back null instead of throwing", async (t) => {
  const calls: PostCall[] = [];
  t.mock.method(axios, "post", async (url: string, body: unknown, opts: { headers?: Record<string, string> }) => {
    calls.push([url, body, opts]);
    return { data: [goodDesign] };
  });
  const user = auth.currentUser;
  (auth as unknown as Record<string, unknown>).currentUser = {
    getIdToken: async () => {
      throw new Error("token expired");
    },
  };
  t.after(() => {
    (auth as unknown as Record<string, unknown>).currentUser = user;
  });
  silenceErrors(t);
  assert.equal(await generateQRDesignSuggestions("a coffee shop loyalty card"), null);
  assert.equal(await suggestQRContent("vcard", "Ada Lovelace"), null);
  assert.equal(calls.length, 0);
});
