import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(process.cwd(), "apps/mobile/app/trends.tsx"), "utf8");
const failures = [];

for (const snippet of [
  "const [isRecentAdviceLoading, setIsRecentAdviceLoading] = useState(false);",
  "setRecentAdvice(null);",
  "setIsRecentAdviceLoading(true);",
  "setIsRecentAdviceLoading(false);",
  "isRecentAdviceLoading ? \"正在更新建议\"",
  "isRecentAdviceLoading ? \"便便精灵正在看这段趋势，先展示本地分析。\"",
]) {
  if (!source.includes(snippet)) {
    failures.push(`apps/mobile/app/trends.tsx missing: ${snippet}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Trend advice loading check passed");
