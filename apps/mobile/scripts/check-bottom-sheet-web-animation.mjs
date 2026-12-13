import { readFileSync } from "node:fs";

const source = readFileSync("apps/mobile/src/components/BottomSheetModal.tsx", "utf8");

if (!source.includes('Platform.OS !== "web"')) {
  throw new Error("BottomSheetModal must disable the native animation driver on web so sheets do not get stuck offscreen.");
}

if (!source.includes("useModalNativeDriver")) {
  throw new Error("BottomSheetModal should centralize modal animation driver selection for open, close, and drag animations.");
}

if (!source.includes('Platform.OS === "web"') || !source.includes("progress.setValue(1)")) {
  throw new Error("BottomSheetModal should open immediately on web; delayed RN Web spring animations make sheets feel unresponsive during preview QA.");
}

console.log("Bottom sheet web animation check passed");
