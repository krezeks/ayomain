import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shellPath = path.join(root, "web-shell.html");
const html = fs.existsSync(shellPath) ? fs.readFileSync(shellPath, "utf8") : "";

test("export shell preserves mobile zoom and avoids a missing favicon request", () => {
  assert.ok(html, "web-shell.html must be kept as the source for the exported page");
  assert.match(html, /<html lang="id">/);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1(?:\.0)?"\s*\/?\s*>/);
  assert.doesNotMatch(html, /maximum-scale\s*=|user-scalable\s*=/i);
  assert.match(html, /<link rel="icon" href="data:,">/);
});

test("export shell loads the local GDevelop runtime and contains no remote scripts", () => {
  assert.match(html, /src="gd\.js"/);
  assert.match(html, /src="code0\.js"/);
  assert.match(html, /src="data\.js"/);
  assert.doesNotMatch(html, /<script[^>]+src="https?:\/\//i);
});
