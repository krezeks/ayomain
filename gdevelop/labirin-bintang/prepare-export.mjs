import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "dist");
await fs.access(output);
await fs.copyFile(path.join(root, "web-shell.html"), path.join(output, "index.html"));
