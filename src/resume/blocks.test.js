import test from "node:test";
import assert from "node:assert/strict";
import { paginate } from "./blocks.js";

const rows = (...kinds) => kinds.map(kind => ({ kind }));

test("keeps a heading and role with the first bullet on overflow", () => {
  assert.deepEqual(paginate(rows("summary", "section", "role", "bullet"), [62, 10, 15, 20], 100), [[0], [1, 2, 3]]);
});

test("explicit breaks continue a role and do not add empty pages", () => {
  assert.deepEqual(paginate(rows("break", "bullet", "break", "break", "bullet", "break"), [0, 30, 0, 0, 30, 0], 100), [[1], [4]]);
});

test("automatic pagination preserves every row and accepts an exact fit", () => {
  assert.deepEqual(paginate(rows("summary", "bullet", "bullet", "skill"), [40, 60, 80, 30], 100), [[0, 1], [2], [3]]);
});
