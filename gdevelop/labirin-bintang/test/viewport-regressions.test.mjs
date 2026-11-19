import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(projectRoot, "src/labirin.js"), "utf8");
const sandbox = {};
sandbox.globalThis = sandbox;
vm.runInNewContext(source, sandbox);

function element(tagName, pointerEvents = "") {
  const attributes = new Map();
  return {
    tagName,
    hidden: false,
    style: { pointerEvents },
    nextElementSibling: null,
    getAttribute(name) { return attributes.has(name) ? attributes.get(name) : null; },
    setAttribute(name, value) { attributes.set(name, String(value)); },
    removeAttribute(name) { attributes.delete(name); }
  };
}

test("standalone maze hides and restores the unused GDevelop renderer surface", () => {
  const { hideGDevelopRendererSurface } = sandbox.LabirinBintang;
  assert.equal(typeof hideGDevelopRendererSurface, "function", "game engine must expose its renderer visibility helper");
  const rendererCanvas = element("CANVAS");
  const rendererLayer = element("DIV", "none");
  const gameBoard = element("CANVAS");
  rendererCanvas.nextElementSibling = rendererLayer;
  const body = { children: [rendererCanvas, rendererLayer, gameBoard] };

  const restore = hideGDevelopRendererSurface(body, gameBoard);
  assert.equal(rendererCanvas.hidden, true);
  assert.equal(rendererLayer.hidden, true);
  assert.equal(rendererCanvas.getAttribute("aria-hidden"), "true");
  assert.equal(rendererLayer.getAttribute("aria-hidden"), "true");

  restore();
  assert.equal(rendererCanvas.hidden, false);
  assert.equal(rendererLayer.hidden, false);
  assert.equal(rendererCanvas.getAttribute("aria-hidden"), null);
  assert.equal(rendererLayer.getAttribute("aria-hidden"), null);
});

test("status indicators wrap instead of widening the game at 200 percent text", () => {
  const hudRule = source.match(/\.lb-hud\s*\{([^}]*)\}/)?.[1] || "";
  assert.match(hudRule, /flex-wrap\s*:\s*wrap/);
});
