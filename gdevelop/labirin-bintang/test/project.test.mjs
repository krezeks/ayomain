import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectPath = path.join(root, "game.json");
let project;
if (fs.existsSync(projectPath)) project = JSON.parse(fs.readFileSync(projectPath, "utf8"));

test("GDevelop project starts Labirin Bintang from one JavaScript scene event", () => {
  assert.ok(project, "game.json must be generated as an editable GDevelop project");
  assert.equal(project.properties.name, "Labirin Bintang Kiko");
  assert.equal(project.firstLayout, "Labirin");
  assert.equal(project.layouts.length, 1);
  const event = project.layouts[0].events.find((item) => item.type === "BuiltinCommonInstructions::JsCode");
  assert.ok(event, "the Labirin scene must contain its GDevelop JavaScript event");
  const code = event.inlineCode.join("\n");
  assert.match(code, /globalThis\.LabirinBintang\.mount\(\)/);
  assert.match(code, /function createMaze\(/);
  assert.match(code, /Kiko mengumpulkan tiga bintang/);
});
