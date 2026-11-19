import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = {};
sandbox.globalThis = sandbox;
vm.runInNewContext(fs.readFileSync(path.join(projectRoot, "src/labirin.js"), "utf8"), sandbox);

function asPlainObject(value) {
  return JSON.parse(JSON.stringify(value));
}

test("game overlay prefers visual viewport dimensions and falls back to document client size", () => {
  const { getViewportRect } = sandbox.LabirinBintang;
  assert.equal(typeof getViewportRect, "function", "game engine must expose its viewport sizing helper");
  assert.deepEqual(asPlainObject(getViewportRect(
    { offsetLeft: 0, offsetTop: 0, width: 360, height: 800 },
    { clientWidth: 480, clientHeight: 1067 },
    480,
    1067
  )), { left: 0, top: 0, width: 360, height: 800 });
  assert.deepEqual(asPlainObject(getViewportRect(
    { offsetLeft: 0, offsetTop: 0, width: 360, height: 800 },
    { clientWidth: 320, clientHeight: 740 },
    480,
    1067
  )), { left: 0, top: 0, width: 320, height: 740 });
  assert.deepEqual(asPlainObject(getViewportRect(
    null,
    { clientWidth: 320, clientHeight: 720 },
    480,
    1067
  )), { left: 0, top: 0, width: 320, height: 720 });
});
