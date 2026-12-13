import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(process.cwd(), "apps/mobile/metro.config.js"), "utf8");
const failures = [];

if (!source.includes("assetExts")) {
  failures.push("Metro config must customize resolver.assetExts for web wasm assets.");
}

if (!source.includes('"wasm"') && !source.includes("'wasm'")) {
  failures.push("Metro config must include wasm in resolver.assetExts so expo-sqlite web can bundle.");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Web wasm asset check passed");
