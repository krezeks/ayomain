import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const template = JSON.parse(await fs.readFile(path.join(root, "project-template.json"), "utf8"));
const source = await fs.readFile(path.join(root, "src/labirin.js"), "utf8");
const eventCode = [
  "if (!globalThis.LabirinBintang) {",
  ...source.trimEnd().split(/\r?\n/).map((line) => `  ${line}`),
  "}",
  "if (!runtimeScene.__labirinBintangMounted) {",
  "  runtimeScene.__labirinBintangMounted = true;",
  "  globalThis.LabirinBintang.mount();",
  "}",
];

template.layouts[0].events = [{
  type: "BuiltinCommonInstructions::JsCode",
  inlineCode: eventCode,
  parameterObjects: "",
  useStrict: true,
  eventsSheetExpanded: false,
}];

await fs.writeFile(path.join(root, "game.json"), `${JSON.stringify(template, null, 2)}\n`);
