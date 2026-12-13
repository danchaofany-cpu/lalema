import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const files = [
  "apps/mobile/src/components/InfoPage.tsx",
  "apps/mobile/src/components/ui.tsx",
  "apps/mobile/app/support.tsx",
  "apps/mobile/app/export.tsx",
  "apps/mobile/app/history.tsx",
  "apps/mobile/app/knowledge.tsx",
  "apps/mobile/app/records/[id].tsx",
];
const failures = [];
const bigFontPattern = /fontSize:\s*(3[0-9]|4[0-9])/;

for (const file of files) {
  const source = readFileSync(resolve(root, file), "utf8");
  if (bigFontPattern.test(source)) {
    failures.push(`${file} uses oversized secondary-page typography.`);
  }
}

for (const file of ["apps/mobile/app/support.tsx", "apps/mobile/app/export.tsx", "apps/mobile/app/history.tsx", "apps/mobile/app/knowledge.tsx", "apps/mobile/app/records/[id].tsx"]) {
  const source = readFileSync(resolve(root, file), "utf8");
  if (!source.includes("SecondaryPage")) {
    failures.push(`${file} should use the shared SecondaryPage shell.`);
  }
}

const secondaryPath = resolve(root, "apps/mobile/src/components/SecondaryPage.tsx");
if (!existsSync(secondaryPath)) {
  failures.push("apps/mobile/src/components/SecondaryPage.tsx is required for a shared secondary-page shell.");
} else {
  const secondarySource = readFileSync(secondaryPath, "utf8");
  for (const snippet of ["secondaryTitle", "fontSize: 24", "secondarySubtitle", "fontSize: 13", "SecondaryCard", "SecondaryLeadCard"]) {
    if (!secondarySource.includes(snippet)) {
      failures.push(`SecondaryPage.tsx missing ${snippet}`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Secondary page UI check passed");
