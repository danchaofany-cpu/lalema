import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(process.cwd(), "apps/mobile/app/index.tsx"), "utf8");
const failures = [];

if (!source.includes("const contentRevealOffset = deleteActionWidth;")) {
  failures.push("Today record swipe delete must move the foreground card left by the full delete action width.");
}

if (!source.includes("outputRange: [-contentRevealOffset, 0]")) {
  failures.push("Today record swipe delete must apply contentRevealOffset to the foreground transform.");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Swipe delete motion check passed");
