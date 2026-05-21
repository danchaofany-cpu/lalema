# Lalema Foundation Mobile Manual Recording Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first runnable codebase foundation for 拉了吗: monorepo structure, shared types, Expo mobile app, local manual bowel-record workflow, and basic tests.

**Architecture:** Use a TypeScript npm workspace with `apps/mobile`, `apps/admin`, `services/api`, and `packages/shared`. This first plan implements only the mobile local-first manual recording path; API and Admin directories are scaffolded but not functionally implemented yet.

**Tech Stack:** npm workspaces, TypeScript, Expo React Native, Expo Router, Zustand, local in-memory repository for phase 1, Vitest for shared package tests.

---

## Scope

This plan implements a working first slice:

- Project root package configuration.
- Shared domain types and Bristol helpers.
- Expo mobile app scaffold.
- Mobile navigation.
- Home, Record, History, Trends, and Profile screens.
- Manual record form.
- Local record store.
- Basic shared package tests.

This plan intentionally does not implement:

- Camera capture.
- AI image recognition.
- SQLite persistence.
- Login and cloud sync.
- NestJS backend.
- Web Admin.
- App Store or Google Play release config.

Those belong in later plans after this foundation runs.

## File Structure

Create:

- `package.json`: root npm workspace scripts.
- `.gitignore`: ignore dependencies, build output, env files, Expo artifacts.
- `README.md`: local development commands.
- `tsconfig.base.json`: shared TypeScript compiler options.
- `packages/shared/package.json`: shared package metadata.
- `packages/shared/tsconfig.json`: shared package TypeScript config.
- `packages/shared/src/index.ts`: public exports.
- `packages/shared/src/records.ts`: record domain types and helpers.
- `packages/shared/src/records.test.ts`: helper tests.
- `apps/mobile/package.json`: Expo app package metadata.
- `apps/mobile/app.json`: Expo config.
- `apps/mobile/tsconfig.json`: mobile TypeScript config.
- `apps/mobile/babel.config.js`: Expo Babel config.
- `apps/mobile/app/_layout.tsx`: root tab navigation.
- `apps/mobile/app/index.tsx`: home screen.
- `apps/mobile/app/record.tsx`: manual record screen.
- `apps/mobile/app/history.tsx`: history screen.
- `apps/mobile/app/trends.tsx`: trends screen.
- `apps/mobile/app/profile.tsx`: profile screen.
- `apps/mobile/src/store/recordsStore.ts`: local record state.
- `apps/mobile/src/theme.ts`: basic design tokens.
- `apps/mobile/src/components/Screen.tsx`: shared screen wrapper.
- `apps/mobile/src/components/RecordSummary.tsx`: reusable record summary row.
- `apps/admin/.gitkeep`: placeholder for later Web Admin.
- `services/api/.gitkeep`: placeholder for later NestJS API.

## Task 1: Root Workspace

**Files:**

- Create: `package.json`
- Create: `.gitignore`
- Create: `README.md`
- Create: `tsconfig.base.json`
- Create: `apps/admin/.gitkeep`
- Create: `services/api/.gitkeep`

- [ ] **Step 1: Create root package configuration**

Create `package.json`:

```json
{
  "name": "lalema",
  "version": "0.1.0",
  "private": true,
  "description": "拉了吗 - privacy-first bowel health tracking app",
  "workspaces": [
    "apps/*",
    "services/*",
    "packages/*"
  ],
  "scripts": {
    "mobile": "npm --workspace apps/mobile run start",
    "mobile:ios": "npm --workspace apps/mobile run ios",
    "mobile:android": "npm --workspace apps/mobile run android",
    "test": "npm --workspace packages/shared run test",
    "typecheck": "npm --workspaces --if-present run typecheck"
  },
  "engines": {
    "node": ">=20.0.0",
    "npm": ">=10.0.0"
  }
}
```

- [ ] **Step 2: Create ignore rules**

Create `.gitignore`:

```gitignore
node_modules/
.expo/
.expo-shared/
dist/
build/
coverage/
*.tsbuildinfo
.DS_Store
.env
.env.*
!.env.example
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
```

- [ ] **Step 3: Create base TypeScript config**

Create `tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "noUncheckedIndexedAccess": true
  }
}
```

- [ ] **Step 4: Create README**

Create `README.md`:

```markdown
# 拉了吗

拉了吗是一个隐私优先的个人排便记录和趋势观察 App。

## 当前阶段

当前代码只实现第一阶段基础能力：

- Expo 移动端工程
- 手动记录
- 本地状态
- 首页、记录、历史、趋势、我的基础页面
- 共享领域类型

AI 识别、后端同步、运营后台会在后续阶段实现。

## 开发命令

安装依赖：

```bash
npm install
```

启动移动端：

```bash
npm run mobile
```

运行测试：

```bash
npm test
```

运行类型检查：

```bash
npm run typecheck
```
```

- [ ] **Step 5: Create placeholder directories**

Create empty placeholder files:

```text
apps/admin/.gitkeep
services/api/.gitkeep
```

- [ ] **Step 6: Verify root files exist**

Run:

```bash
test -f package.json && test -f .gitignore && test -f README.md && test -f tsconfig.base.json && test -f apps/admin/.gitkeep && test -f services/api/.gitkeep
```

Expected: command exits with status `0`.

- [ ] **Step 7: Commit**

```bash
git add package.json .gitignore README.md tsconfig.base.json apps/admin/.gitkeep services/api/.gitkeep
git commit -m "chore: initialize workspace"
```

Expected: commit succeeds.

## Task 2: Shared Domain Package

**Files:**

- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/records.ts`
- Create: `packages/shared/src/records.test.ts`

- [ ] **Step 1: Create shared package metadata**

Create `packages/shared/package.json`:

```json
{
  "name": "@lalema/shared",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.4.5",
    "vitest": "^1.6.0"
  }
}
```

- [ ] **Step 2: Create TypeScript config**

Create `packages/shared/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "src",
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 3: Write failing domain tests**

Create `packages/shared/src/records.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  BRISTOL_TYPES,
  createManualRecord,
  getBristolLabel,
  summarizeTendency,
} from "./records";

describe("record domain helpers", () => {
  it("defines seven Bristol types", () => {
    expect(BRISTOL_TYPES).toHaveLength(7);
    expect(getBristolLabel(1)).toBe("分离硬块");
    expect(getBristolLabel(4)).toBe("光滑柔软");
    expect(getBristolLabel(7)).toBe("水样");
  });

  it("summarizes tendency from Bristol type", () => {
    expect(summarizeTendency(1)).toBe("偏干");
    expect(summarizeTendency(4)).toBe("正常");
    expect(summarizeTendency(7)).toBe("偏稀");
  });

  it("creates a manual record with safe defaults", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "早餐后",
      habits: ["饮水充足"],
    });

    expect(record.inputType).toBe("manual");
    expect(record.tendency).toBe("正常");
    expect(record.photoRetention).toBe("no_upload");
    expect(record.userEdited).toBe(true);
    expect(record.aiExplanation).toBe("");
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run:

```bash
npm install
npm --workspace packages/shared run test
```

Expected: FAIL because `packages/shared/src/records.ts` does not exist.

- [ ] **Step 5: Implement domain types and helpers**

Create `packages/shared/src/records.ts`:

```ts
export type RecordInputType = "photo" | "manual";

export type BristolType = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type StoolTendency = "偏干" | "正常" | "偏稀" | "需留意";

export type PhotoRetention = "no_upload" | "delete_after_analysis" | "keep_for_history";

export type HabitTag =
  | "饮水充足"
  | "饮水较少"
  | "辛辣"
  | "油腻"
  | "蔬果"
  | "运动"
  | "熬夜"
  | "压力";

export type BowelRecord = {
  id: string;
  userId: string;
  recordedAt: string;
  inputType: RecordInputType;
  bristolType: BristolType;
  color: string;
  shape: string;
  tendency: StoolTendency;
  confidence: number;
  aiExplanation: string;
  userEdited: boolean;
  photoLocalUri: string | null;
  photoRemoteKey: string | null;
  photoRetention: PhotoRetention;
  notes: string;
  habits: HabitTag[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type CreateManualRecordInput = {
  bristolType: BristolType;
  color: string;
  recordedAt: string;
  notes: string;
  habits: HabitTag[];
};

export const BRISTOL_TYPES: Array<{ value: BristolType; label: string; tendency: StoolTendency }> = [
  { value: 1, label: "分离硬块", tendency: "偏干" },
  { value: 2, label: "块状", tendency: "偏干" },
  { value: 3, label: "表面裂纹", tendency: "正常" },
  { value: 4, label: "光滑柔软", tendency: "正常" },
  { value: 5, label: "柔软块状", tendency: "正常" },
  { value: 6, label: "糊状", tendency: "偏稀" },
  { value: 7, label: "水样", tendency: "偏稀" },
];

export const getBristolLabel = (type: BristolType): string => {
  return BRISTOL_TYPES.find((item) => item.value === type)?.label ?? "未知";
};

export const summarizeTendency = (type: BristolType): StoolTendency => {
  return BRISTOL_TYPES.find((item) => item.value === type)?.tendency ?? "需留意";
};

export const createManualRecord = (input: CreateManualRecordInput): BowelRecord => {
  const now = new Date().toISOString();

  return {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
    userId: "guest",
    recordedAt: input.recordedAt,
    inputType: "manual",
    bristolType: input.bristolType,
    color: input.color,
    shape: getBristolLabel(input.bristolType),
    tendency: summarizeTendency(input.bristolType),
    confidence: 1,
    aiExplanation: "",
    userEdited: true,
    photoLocalUri: null,
    photoRemoteKey: null,
    photoRetention: "no_upload",
    notes: input.notes,
    habits: input.habits,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
};
```

- [ ] **Step 6: Create shared package exports**

Create `packages/shared/src/index.ts`:

```ts
export * from "./records";
```

- [ ] **Step 7: Run tests**

Run:

```bash
npm --workspace packages/shared run test
```

Expected: PASS, 3 tests pass.

- [ ] **Step 8: Run typecheck**

Run:

```bash
npm --workspace packages/shared run typecheck
```

Expected: PASS with no TypeScript errors.

- [ ] **Step 9: Commit**

```bash
git add packages/shared package-lock.json
git commit -m "feat: add shared record domain"
```

Expected: commit succeeds.

## Task 3: Expo Mobile App Scaffold

**Files:**

- Create: `apps/mobile/package.json`
- Create: `apps/mobile/app.json`
- Create: `apps/mobile/tsconfig.json`
- Create: `apps/mobile/babel.config.js`

- [ ] **Step 1: Create mobile package metadata**

Create `apps/mobile/package.json`:

```json
{
  "name": "@lalema/mobile",
  "version": "0.1.0",
  "private": true,
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "ios": "expo start --ios",
    "android": "expo start --android",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@expo/vector-icons": "^14.0.2",
    "@lalema/shared": "*",
    "expo": "~51.0.0",
    "expo-router": "~3.5.0",
    "expo-status-bar": "~1.12.1",
    "react": "18.2.0",
    "react-native": "0.74.5",
    "react-native-safe-area-context": "4.10.5",
    "react-native-screens": "3.31.1",
    "zustand": "^4.5.2"
  },
  "devDependencies": {
    "@types/react": "~18.2.79",
    "typescript": "^5.4.5"
  }
}
```

- [ ] **Step 2: Create Expo config**

Create `apps/mobile/app.json`:

```json
{
  "expo": {
    "name": "拉了吗",
    "slug": "lalema",
    "scheme": "lalema",
    "version": "0.1.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.lalema.app"
    },
    "android": {
      "package": "com.lalema.app"
    },
    "plugins": ["expo-router"],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

- [ ] **Step 3: Create mobile TypeScript config**

Create `apps/mobile/tsconfig.json`:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["app/**/*.tsx", "src/**/*.ts", "src/**/*.tsx", "expo-env.d.ts"]
}
```

- [ ] **Step 4: Create Babel config**

Create `apps/mobile/babel.config.js`:

```js
module.exports = function (api) {
  api.cache(true);

  return {
    presets: ["babel-preset-expo"],
  };
};
```

- [ ] **Step 5: Install dependencies**

Run:

```bash
npm install
```

Expected: dependencies install and `package-lock.json` is created or updated.

- [ ] **Step 6: Commit**

```bash
git add apps/mobile package-lock.json
git commit -m "chore: scaffold expo mobile app"
```

Expected: commit succeeds.

## Task 4: Mobile Theme and Shared Components

**Files:**

- Create: `apps/mobile/src/theme.ts`
- Create: `apps/mobile/src/components/Screen.tsx`
- Create: `apps/mobile/src/components/RecordSummary.tsx`

- [ ] **Step 1: Create theme tokens**

Create `apps/mobile/src/theme.ts`:

```ts
export const colors = {
  background: "#F7F4EF",
  surface: "#FFFFFF",
  text: "#202124",
  muted: "#6B6F76",
  border: "#E3DED6",
  primary: "#2F7D68",
  primaryMuted: "#DDEEE8",
  warning: "#A15C38",
  danger: "#A63A3A",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};
```

- [ ] **Step 2: Create screen wrapper**

Create `apps/mobile/src/components/Screen.tsx`:

```tsx
import type { PropsWithChildren } from "react";
import { SafeAreaView, ScrollView, StyleSheet, View } from "react-native";
import { colors, spacing } from "../theme";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
}>;

export const Screen = ({ children, scroll = true }: ScreenProps) => {
  if (!scroll) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>{children}</View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
});
```

- [ ] **Step 3: Create record summary component**

Create `apps/mobile/src/components/RecordSummary.tsx`:

```tsx
import type { BowelRecord } from "@lalema/shared";
import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme";

type RecordSummaryProps = {
  record: BowelRecord;
};

export const RecordSummary = ({ record }: RecordSummaryProps) => {
  const date = new Date(record.recordedAt);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>Bristol {record.bristolType} 型</Text>
        <Text style={styles.time}>
          {date.toLocaleDateString("zh-CN")} {date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
      <Text style={styles.meta}>
        {record.color} · {record.shape} · {record.tendency}
      </Text>
      {record.notes ? <Text style={styles.notes}>{record.notes}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  time: {
    color: colors.muted,
    fontSize: 12,
  },
  meta: {
    color: colors.text,
    fontSize: 14,
  },
  notes: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
```

- [ ] **Step 4: Run mobile typecheck**

Run:

```bash
npm --workspace apps/mobile run typecheck
```

Expected: FAIL because app entry files do not exist yet.

- [ ] **Step 5: Commit**

```bash
git add apps/mobile/src
git commit -m "feat: add mobile theme components"
```

Expected: commit succeeds.

## Task 5: Local Record Store

**Files:**

- Create: `apps/mobile/src/store/recordsStore.ts`

- [ ] **Step 1: Create local Zustand store**

Create `apps/mobile/src/store/recordsStore.ts`:

```ts
import type { BowelRecord, CreateManualRecordInput } from "@lalema/shared";
import { createManualRecord } from "@lalema/shared";
import { create } from "zustand";

type RecordsState = {
  records: BowelRecord[];
  addManualRecord: (input: CreateManualRecordInput) => BowelRecord;
  deleteRecord: (id: string) => void;
  latestRecord: () => BowelRecord | null;
};

export const useRecordsStore = create<RecordsState>((set, get) => ({
  records: [],
  addManualRecord: (input) => {
    const record = createManualRecord(input);
    set((state) => ({
      records: [record, ...state.records],
    }));
    return record;
  },
  deleteRecord: (id) => {
    const now = new Date().toISOString();
    set((state) => ({
      records: state.records.map((record) =>
        record.id === id ? { ...record, deletedAt: now, updatedAt: now } : record,
      ),
    }));
  },
  latestRecord: () => {
    return get().records.find((record) => record.deletedAt === null) ?? null;
  },
}));
```

- [ ] **Step 2: Run mobile typecheck**

Run:

```bash
npm --workspace apps/mobile run typecheck
```

Expected: FAIL because app entry files do not exist yet.

- [ ] **Step 3: Commit**

```bash
git add apps/mobile/src/store/recordsStore.ts
git commit -m "feat: add local records store"
```

Expected: commit succeeds.

## Task 6: Mobile Navigation and Screens

**Files:**

- Create: `apps/mobile/app/_layout.tsx`
- Create: `apps/mobile/app/index.tsx`
- Create: `apps/mobile/app/record.tsx`
- Create: `apps/mobile/app/history.tsx`
- Create: `apps/mobile/app/trends.tsx`
- Create: `apps/mobile/app/profile.tsx`

- [ ] **Step 1: Create tab layout**

Create `apps/mobile/app/_layout.tsx`:

```tsx
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { colors } from "../src/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcon = (name: IconName) => {
  return ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size} color={color} />;
};

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "首页", tabBarIcon: tabIcon("home-outline") }} />
      <Tabs.Screen name="record" options={{ title: "记录", tabBarIcon: tabIcon("add-circle-outline") }} />
      <Tabs.Screen name="trends" options={{ title: "趋势", tabBarIcon: tabIcon("analytics-outline") }} />
      <Tabs.Screen name="history" options={{ title: "历史", tabBarIcon: tabIcon("calendar-outline") }} />
      <Tabs.Screen name="profile" options={{ title: "我的", tabBarIcon: tabIcon("person-outline") }} />
    </Tabs>
  );
}
```

- [ ] **Step 2: Create home screen**

Create `apps/mobile/app/index.tsx`:

```tsx
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { RecordSummary } from "../src/components/RecordSummary";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function HomeScreen() {
  const records = useRecordsStore((state) => state.records.filter((record) => record.deletedAt === null));
  const latest = records[0] ?? null;

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.kicker}>拉了吗</Text>
        <Text style={styles.title}>{records.length > 0 ? "今天继续保持观察" : "先记录一次身体信号"}</Text>
        <Text style={styles.body}>记录颜色、形状和 Bristol 类型，App 会用观察语言帮你看近 7 天变化。</Text>
        <Link href="/record" style={styles.cta}>
          记录一次
        </Link>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>最近一次</Text>
        {latest ? <RecordSummary record={latest} /> : <Text style={styles.empty}>还没有记录。完成第一次记录后，这里会显示最近状态。</Text>}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>近 7 天摘要</Text>
        <View style={styles.metricRow}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{records.length}</Text>
            <Text style={styles.metricLabel}>记录次数</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{latest?.tendency ?? "无"}</Text>
            <Text style={styles.metricLabel}>最近倾向</Text>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
    gap: spacing.md,
    padding: spacing.xl,
  },
  kicker: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 34,
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  cta: {
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    borderRadius: 8,
    color: colors.surface,
    fontSize: 16,
    fontWeight: "700",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  empty: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    padding: spacing.lg,
  },
  metricRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  metric: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    padding: spacing.lg,
  },
  metricValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
});
```

- [ ] **Step 3: Create manual record screen**

Create `apps/mobile/app/record.tsx`:

```tsx
import type { BristolType, HabitTag } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const colorsOptions = ["棕色", "深棕", "偏黄", "偏绿", "偏黑", "偏红"];
const habitOptions: HabitTag[] = ["饮水充足", "饮水较少", "辛辣", "油腻", "蔬果", "运动", "熬夜", "压力"];

export default function RecordScreen() {
  const router = useRouter();
  const addManualRecord = useRecordsStore((state) => state.addManualRecord);
  const [bristolType, setBristolType] = useState<BristolType>(4);
  const [color, setColor] = useState("棕色");
  const [notes, setNotes] = useState("");
  const [habits, setHabits] = useState<HabitTag[]>([]);

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const save = () => {
    addManualRecord({
      bristolType,
      color,
      recordedAt: new Date().toISOString(),
      notes,
      habits,
    });
    router.replace("/");
  };

  return (
    <Screen>
      <View>
        <Text style={styles.title}>手动记录</Text>
        <Text style={styles.subtitle}>第一版先记录结构化信息。拍照 AI 识别会在下一阶段加入。</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Bristol 类型</Text>
        <View style={styles.grid}>
          {BRISTOL_TYPES.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => setBristolType(item.value)}
              style={[styles.option, bristolType === item.value && styles.optionActive]}
            >
              <Text style={[styles.optionText, bristolType === item.value && styles.optionTextActive]}>
                {item.value} 型
              </Text>
              <Text style={[styles.optionMeta, bristolType === item.value && styles.optionTextActive]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>颜色</Text>
        <View style={styles.grid}>
          {colorsOptions.map((item) => (
            <Pressable key={item} onPress={() => setColor(item)} style={[styles.option, color === item && styles.optionActive]}>
              <Text style={[styles.optionText, color === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>生活备注</Text>
        <View style={styles.grid}>
          {habitOptions.map((item) => (
            <Pressable key={item} onPress={() => toggleHabit(item)} style={[styles.option, habits.includes(item) && styles.optionActive]}>
              <Text style={[styles.optionText, habits.includes(item) && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>补充说明</Text>
        <TextInput
          multiline
          onChangeText={setNotes}
          placeholder="例如：早餐后、昨晚熬夜、今天喝水少"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={notes}
        />
      </View>

      <Pressable onPress={save} style={styles.saveButton}>
        <Text style={styles.saveText}>保存记录</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  section: {
    gap: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  option: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    minWidth: 96,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  optionMeta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  optionTextActive: {
    color: colors.surface,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    minHeight: 96,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.lg,
  },
  saveText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: "800",
  },
});
```

- [ ] **Step 4: Create history screen**

Create `apps/mobile/app/history.tsx`:

```tsx
import { StyleSheet, Text } from "react-native";
import { RecordSummary } from "../src/components/RecordSummary";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function HistoryScreen() {
  const records = useRecordsStore((state) => state.records.filter((record) => record.deletedAt === null));

  return (
    <Screen>
      <Text style={styles.title}>历史记录</Text>
      {records.length === 0 ? (
        <Text style={styles.empty}>还没有历史记录。</Text>
      ) : (
        records.map((record) => <RecordSummary key={record.id} record={record} />)
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  empty: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    padding: spacing.lg,
  },
});
```

- [ ] **Step 5: Create trends screen**

Create `apps/mobile/app/trends.tsx`:

```tsx
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function TrendsScreen() {
  const records = useRecordsStore((state) => state.records.filter((record) => record.deletedAt === null));
  const dryCount = records.filter((record) => record.tendency === "偏干").length;
  const normalCount = records.filter((record) => record.tendency === "正常").length;
  const looseCount = records.filter((record) => record.tendency === "偏稀").length;

  return (
    <Screen>
      <Text style={styles.title}>近 7 天趋势</Text>
      <Text style={styles.subtitle}>当前阶段基于本地手动记录展示基础统计。</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>频率</Text>
        <Text style={styles.value}>{records.length} 次</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>状态倾向</Text>
        <Text style={styles.meta}>偏干 {dryCount} 次</Text>
        <Text style={styles.meta}>正常 {normalCount} 次</Text>
        <Text style={styles.meta}>偏稀 {looseCount} 次</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  value: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: "800",
  },
  meta: {
    color: colors.muted,
    fontSize: 15,
  },
});
```

- [ ] **Step 6: Create profile screen**

Create `apps/mobile/app/profile.tsx`:

```tsx
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { colors, spacing } from "../src/theme";

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={styles.title}>我的</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>游客模式</Text>
        <Text style={styles.body}>当前记录只保存在本机。登录和云端同步会在后续阶段加入。</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>健康说明</Text>
        <Text style={styles.body}>拉了吗只做个人记录和趋势观察，不提供疾病诊断、治疗建议或医疗结论。</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>隐私设置</Text>
        <Text style={styles.body}>拍照上传、识别后删除原图和数据删除请求会在 AI 识别阶段加入。</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
});
```

- [ ] **Step 7: Run mobile typecheck**

Run:

```bash
npm --workspace apps/mobile run typecheck
```

Expected: PASS with no TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add apps/mobile/app
git commit -m "feat: add mobile manual record screens"
```

Expected: commit succeeds.

## Task 7: Full Verification and Local Preview

**Files:**

- Modify only if verification exposes real errors.

- [ ] **Step 1: Run shared tests**

Run:

```bash
npm test
```

Expected: PASS, shared package tests pass.

- [ ] **Step 2: Run full typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS for packages with `typecheck` scripts.

- [ ] **Step 3: Start Expo dev server**

Run:

```bash
npm run mobile
```

Expected: Expo dev server starts and prints a QR code or localhost URL.

- [ ] **Step 4: Verify app manually**

In Expo Go or an Expo development client:

1. Open the app.
2. Confirm the bottom tabs show 首页、记录、趋势、历史、我的。
3. Tap 记录.
4. Select Bristol 4 型.
5. Select 棕色.
6. Add note `早餐后`.
7. Save.
8. Confirm 首页 shows the latest record.
9. Confirm 历史 shows the record.
10. Confirm 趋势 shows frequency `1 次`.

- [ ] **Step 5: Commit verification fixes if any**

If fixes were needed:

```bash
git add .
git commit -m "fix: stabilize mobile foundation"
```

Expected: commit succeeds.

## Task 8: Push to GitHub

**Files:**

- No code files unless repository metadata needs update.

- [ ] **Step 1: Confirm repository root**

Run:

```bash
pwd
git status --short
```

Expected:

- `pwd` prints the `拉了吗` project directory.
- `git status --short` shows no unexpected unrelated files.

- [ ] **Step 2: Add remote**

Run:

```bash
git remote add origin https://github.com/danchaofany-cpu/lalema.git
```

Expected: remote is added. If remote already exists, run:

```bash
git remote set-url origin https://github.com/danchaofany-cpu/lalema.git
```

- [ ] **Step 3: Push main branch**

Run:

```bash
git branch -M main
git push -u origin main
```

Expected: push succeeds. If HTTPS authentication fails, switch to SSH:

```bash
git remote set-url origin git@github.com:danchaofany-cpu/lalema.git
git push -u origin main
```

## Self-Review Checklist

- Spec coverage: this plan covers the first executable slice from the MVP spec: workspace, shared types, mobile navigation, local manual record, local history, local trend summary, and non-diagnostic wording.
- Deferred scope is explicit: camera, AI, SQLite, auth, sync, API, Admin, and release config are excluded from this first plan.
- Placeholder scan: no task uses unresolved placeholder language or undefined follow-up instructions.
- Type consistency: `BowelRecord`, `CreateManualRecordInput`, `BristolType`, `HabitTag`, and `StoolTendency` are defined before mobile usage.
- Verification: plan includes shared tests, mobile typecheck, full workspace typecheck, and Expo preview.
