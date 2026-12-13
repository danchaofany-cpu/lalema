import { readFileSync } from "node:fs";

const source = readFileSync("apps/mobile/src/components/RecordSheet.tsx", "utf8");

const optionStart = source.indexOf("function BristolOption");
const optionEnd = source.indexOf("function StoolShape", optionStart);

if (optionStart === -1 || optionEnd === -1) {
  throw new Error("Could not find BristolOption in RecordSheet.tsx");
}

const optionSource = source.slice(optionStart, optionEnd);

if (!optionSource.includes("onPress={onSelect}")) {
  throw new Error("Bristol type options must select via onPress so web and native taps consistently update the selected type.");
}

if (/onPressOut=\{pressOut\}/.test(optionSource) && /const pressOut = \(\) => \{\s*onSelect\(\);/.test(optionSource)) {
  throw new Error("Bristol type selection should not depend on onPressOut; release events can be lost when nested in animated sheets.");
}

console.log("Record sheet Bristol selection check passed");
