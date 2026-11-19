import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(projectRoot, "../..");
const catalog = fs.readFileSync(path.join(repoRoot, "games/catalog.js"), "utf8");
const launcherPath = path.join(repoRoot, "games/labirin-gdevelop.js");
const launcher = fs.existsSync(launcherPath) ? fs.readFileSync(launcherPath, "utf8") : "";

test("Ayomain catalog exposes a separate GDevelop version of Labirin", () => {
  assert.match(catalog, /"labirin-gdevelop\.js"/);
  const games = [];
  const builders = {};
  vm.runInNewContext(launcher, {
    URL,
    document: { currentScript: { src: "https://ayomain.test/games/labirin-gdevelop.js" } },
    registerGame: game => games.push(game),
    BUILDERS: builders
  });
  assert.equal(games[0]?.id, "labirin-gdevelop");
  assert.equal(typeof builders[games[0]?.id], "function");
});

test("portal launcher opens the matching Pages game in a new tab safely", () => {
  assert.match(launcher, /gdevelop\/labirin-bintang\/dist\//);
  assert.match(launcher, /target\s*=\s*"_blank"/);
  assert.match(launcher, /rel\s*=\s*"noopener"/);
});
