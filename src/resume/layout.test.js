import assert from "node:assert/strict";
import test from "node:test";
import { changeHistory, history } from "./history.js";
import { layout, replaceAt, safeUrl } from "./layout.js";

test("existing resumes retain template defaults and custom styles round trip", () => {
  assert.equal(layout("executive").paper, "letter");
  assert.equal(layout("folio").font, "Ibarra Real Nova Variable");
  const design = { paper: "a4", font: "Inter", size: 12, accent: "#135249", margin: 14, spacing: 1.5 };
  assert.deepEqual(layout("executive", JSON.parse(JSON.stringify(design))), design);
});

test("editing a nested bullet leaves the previous draft unchanged", () => {
  const original = { projects: [{ bullets: ["one", "two"] }] };
  const updated = replaceAt(original, ["projects", 0, "bullets", 1], "changed");
  assert.deepEqual(original.projects[0].bullets, ["one", "two"]);
  assert.deepEqual(updated.projects[0].bullets, ["one", "changed"]);
});

test("typing is grouped, redo works, and new edits discard redo", () => {
  const type = (state, time) => changeHistory(state, { group: "name", time, update: v => v + "a" });
  const edited = type(type(history(""), 1), 20);
  const prev = changeHistory(edited, { type: "undo" });
  assert.equal(prev.content, "");
  assert.equal(changeHistory(prev, { type: "redo" }).content, "aa");
  assert.equal(type(prev, 40).future.length, 0);
});

test("only supported link schemes are rendered", () => {
  assert.equal(safeUrl("javascript:alert(1)"), undefined);
  assert.equal(safeUrl("https://example.com"), "https://example.com");
});
