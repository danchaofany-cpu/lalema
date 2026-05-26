import { Link } from "expo-router";
import { Camera, Edit3, Smile } from "lucide-react-native";
import { useMemo, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AiScanningSheet } from "../src/components/AiScanningSheet";
import { RecordSheet } from "../src/components/RecordSheet";
import { TimerCard } from "../src/components/TimerCard";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const formatDate = (date = new Date()) => `${date.getMonth() + 1}月${date.getDate()}日`;
const formatTime = (value: string) => new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });

export default function HomeScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const latest = records[0] ?? null;
  const today = new Date();
  const [recordSheetVisible, setRecordSheetVisible] = useState(false);
  const [aiPrefill, setAiPrefill] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDuration, setTimerDuration] = useState<number | null>(null);
  const depth = useRef(new Animated.Value(0)).current;

  const setDepth = (active: boolean) => {
    Animated.timing(depth, {
      duration: 420,
      toValue: active ? 1 : 0,
      useNativeDriver: true,
    }).start();
  };

  const openManualSheet = (durationSeconds: number | null = null) => {
    setAiPrefill(false);
    setTimerDuration(durationSeconds);
    setRecordSheetVisible(true);
    setDepth(true);
  };

  const closeRecordSheet = () => {
    setRecordSheetVisible(false);
    setTimerDuration(null);
    setDepth(timerRunning);
  };

  const startAiFlow = () => {
    setScannerVisible(true);
    setDepth(true);
    setTimeout(() => {
      setScannerVisible(false);
      setAiPrefill(true);
      setTimerDuration(null);
      setRecordSheetVisible(true);
    }, 1500);
  };

  const onTimerRunningChange = (running: boolean) => {
    setTimerRunning(running);
    setDepth(running || recordSheetVisible || scannerVisible);
  };

  const scale = depth.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] });
  const translateY = depth.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const opacity = depth.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] });

  return (
    <>
      <Animated.View style={[styles.depthWrapper, { opacity, transform: [{ scale }, { translateY }] }]}>
        <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>今日</Text>
              <Text style={styles.subtitle}>{formatDate(today)} / {weekdays[today.getDay()]}</Text>
            </View>
            <View style={styles.headerRight}>
              <Text style={styles.greeting}>上午好</Text>
              <Text style={styles.headerHint}>顺手记一下身体信号</Text>
              <View style={styles.weekDots}>
                {Array.from({ length: 7 }).map((_, index) => (
                  <View key={index} style={[styles.weekDot, index < Math.min(records.length, 2) && styles.weekDotActive]} />
                ))}
              </View>
            </View>
          </View>

          <View style={styles.actionGrid}>
            <ActionCard
              Icon={Edit3}
              description="特征、饮食与习惯"
              tone="manual"
              title="手动记录"
              onPress={() => openManualSheet()}
            />
            <ActionCard
              Icon={Camera}
              description="AI 预填，本地核对"
              tone="ai"
              title="拍照辅助"
              onPress={startAiFlow}
            />
          </View>

          <TimerCard onFinish={openManualSheet} onRunningChange={onTimerRunningChange} />

          <View style={styles.sectionTitle}>
            <Text style={styles.sectionText}>今日回顾</Text>
            <Text style={styles.sectionAction}>最近记录</Text>
          </View>

          <Card style={styles.historyCard}>
            {latest ? (
              <Link href={`/records/${latest.id}`} asChild>
                <Pressable style={styles.historyItem}>
                  <View style={styles.historyInfo}>
                    <View style={styles.historyMainRow}>
                      <View style={[styles.colorDot, { backgroundColor: latest.color.includes("绿") ? "#879A6B" : "#A67C52" }]} />
                      <Text style={styles.historyMainText}>{latest.tendency === "正常" ? "形态理想" : latest.tendency}</Text>
                    </View>
                    <Text style={styles.historyTags}>{latest.habits.length ? `🏷️ ${latest.habits.join(" · ")}` : `类型 ${latest.bristolType} · ${latest.color}`}</Text>
                  </View>
                  <Text style={styles.historyTime}>{formatTime(latest.recordedAt)}</Text>
                </Pressable>
              </Link>
            ) : (
              <View style={styles.emptyState}>
                <Smile color={colors.primary} size={32} strokeWidth={2.3} />
                <Text style={styles.emptyText}>今天还没有记录。可以手动记一次，或先开启计时器。</Text>
              </View>
            )}
          </Card>
        </ScrollView>
      </Animated.View>

      <AiScanningSheet visible={scannerVisible} />
      <RecordSheet aiPrefill={aiPrefill} durationSeconds={timerDuration} onClose={closeRecordSheet} visible={recordSheetVisible} />
    </>
  );
}

function ActionCard({ Icon, description, onPress, title, tone }: { Icon: typeof Edit3; description: string; onPress: () => void; title: string; tone: "manual" | "ai" }) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scale, { damping: 10, stiffness: 260, toValue: 0.92, useNativeDriver: true }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, { damping: 9, stiffness: 180, toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
      <Pressable onPress={onPress} onPressIn={pressIn} onPressOut={pressOut} style={[styles.actionCard, tone === "manual" ? styles.actionManual : styles.actionAi]}>
        <View style={styles.actionIcon}>
          <Icon color={colors.text} size={17} strokeWidth={2.2} />
        </View>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionDesc}>{description}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  depthWrapper: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    paddingBottom: 120,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 0,
    lineHeight: 38,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  greeting: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  headerHint: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  weekDots: {
    flexDirection: "row",
    gap: 4,
    marginTop: spacing.sm,
  },
  weekDot: {
    backgroundColor: "#E0E0E0",
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  weekDotActive: {
    backgroundColor: colors.primary,
  },
  actionGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  actionCard: {
    borderRadius: 20,
    padding: spacing.lg,
  },
  actionManual: {
    backgroundColor: colors.manual,
  },
  actionAi: {
    backgroundColor: colors.ai,
  },
  actionIcon: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.5)",
    borderRadius: 12,
    height: 32,
    justifyContent: "center",
    marginBottom: spacing.md,
    width: 32,
  },
  actionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  actionDesc: {
    color: "rgba(51,51,51,0.6)",
    fontSize: 11,
  },
  sectionTitle: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  sectionText: {
    color: colors.muted,
    fontSize: 14,
  },
  sectionAction: {
    color: colors.muted,
    fontSize: 12,
  },
  historyCard: {
    marginBottom: spacing.xl,
    paddingVertical: 0,
  },
  historyItem: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
  },
  historyInfo: {
    gap: 6,
  },
  historyMainRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  colorDot: {
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  historyMainText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  historyTags: {
    color: colors.muted,
    fontSize: 11,
    paddingLeft: 24,
  },
  historyTime: {
    color: colors.muted,
    fontSize: 12,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
});
