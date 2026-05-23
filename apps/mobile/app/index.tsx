import { Link } from "expo-router";
import { CalendarDays, Check, Clock3, ClipboardList, ListChecks, Smile, Sprout, TrendingUp } from "lucide-react-native";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const homeMascot = require("../assets/mascot/home.png");

const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const formatDate = (date = new Date()) => `${date.getMonth() + 1}月${date.getDate()}日`;
const formatShortDate = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;
const formatTime = (value: string) => new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });

const recentDays = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
};

export default function HomeScreen() {
  const records = useRecordsStore((state) => state.visibleRecords());
  const latest = records[0] ?? null;
  const today = new Date();
  const todayRecords = records.filter((record) => new Date(record.recordedAt).toDateString() === today.toDateString());
  const hasToday = todayRecords.length > 0;

  const countForDay = (date: Date) => records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString()).length;

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.brand}>拉了吗～</Text>
            <View style={styles.dateRow}>
              <Text style={styles.sun}>☀</Text>
              <Text style={styles.dateText}>
                {formatDate(today)}　{weekdays[today.getDay()]}
              </Text>
            </View>
          </View>
          <View style={styles.roundButton}>
            <CalendarDays color={colors.primary} size={25} strokeWidth={2.6} />
          </View>
        </View>
        <Text style={styles.heroTitle}>今天过得怎么样?</Text>
        <Text style={styles.heroSub}>规律记录，轻松掌握身体信号</Text>
        <View style={styles.bgBubble} />
      </View>

      <Card style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <View style={styles.statusIcon}>
            <ListChecks color={colors.surfacePure} size={28} strokeWidth={2.8} />
          </View>
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>{hasToday ? "今天已经记录啦" : "今天还没有记录哦"}</Text>
            <Text style={styles.statusSub}>{hasToday ? "继续保持，最近的状态会更清楚。" : "记录一次，了解你的身体状态"}</Text>
          </View>
        </View>

        <View style={styles.mascotFrame}>
          <Image source={homeMascot} style={styles.mascot} />
        </View>

        <View style={styles.summaryGrid}>
          <Info icon={<Clock3 color={colors.primary} size={24} />} label="时间" value={latest ? formatTime(latest.recordedAt) : "--:--"} />
          <Info icon={<Sprout color={colors.primary} size={24} />} label="类型" value={latest ? `${latest.bristolType}型` : "--"} />
          <Info icon={<Smile color={colors.primary} size={24} />} label="状态" value={latest?.tendency ?? "--"} />
        </View>

        <Link href="/record" asChild>
          <Pressable style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{hasToday ? "再记一次" : "记录一次"}</Text>
          </Pressable>
        </Link>

        <View style={styles.privacyRow}>
          <View style={styles.shield}>
            <Check color={colors.primary} size={15} strokeWidth={3} />
          </View>
          <Text style={styles.privacyText}>你的记录仅自己可见，安心记录</Text>
        </View>
      </Card>

      <Card style={styles.trendCard}>
        <View style={styles.cardTitleRow}>
          <View style={styles.softIcon}>
            <TrendingUp color={colors.primary} size={22} strokeWidth={2.6} />
          </View>
          <Text style={styles.cardTitle}>近 7 天趋势</Text>
        </View>
        <View style={styles.weekGrid}>
          {recentDays().map((day, index) => {
            const count = countForDay(day);
            const active = count > 0;
            const isToday = index === 6;
            return (
              <View key={day.toISOString()} style={styles.weekItem}>
                <View style={[styles.weekCircle, active && styles.weekCircleActive]}>{active ? <Smile color={colors.primary} size={15} strokeWidth={2.6} /> : null}</View>
                <View style={[styles.weekBar, active && styles.weekBarActive, count > 1 && styles.weekBarTall]} />
              <Text style={[styles.weekDate, isToday && styles.weekDateActive]}>{formatShortDate(day)}</Text>
                <Text style={[styles.weekDay, isToday && styles.weekDateActive]}>{isToday ? "今天" : weekdays[day.getDay()]}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={styles.latestCard}>
        <View style={styles.latestLeft}>
          <View style={styles.softIcon}>
            <Clock3 color={colors.primary} size={24} strokeWidth={2.7} />
          </View>
          <View>
            <Text style={styles.cardTitle}>最近一次记录</Text>
            <Text style={styles.latestText}>{latest ? `${formatDate(new Date(latest.recordedAt))}　${formatTime(latest.recordedAt)} · ${latest.bristolType}型 · ${latest.color} · ${latest.tendency}` : "完成第一次记录后会显示在这里"}</Text>
          </View>
        </View>
        {latest ? (
          <Link href={`/records/${latest.id}`} asChild>
            <Pressable style={styles.detailButton}>
              <Text style={styles.detailText}>查看详情</Text>
            </Pressable>
          </Link>
        ) : null}
      </Card>
    </ScrollView>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoIcon}>{icon}</View>
      <Text style={styles.infoValue}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    paddingBottom: 120,
    paddingHorizontal: 16,
    paddingTop: 56,
  },
  hero: {
    minHeight: 224,
  },
  topRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  brand: {
    color: colors.primary,
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: 0,
  },
  dateRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: 26,
  },
  sun: {
    color: colors.yellow,
    fontSize: 22,
  },
  dateText: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "700",
  },
  roundButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 25,
    height: 50,
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    width: 50,
  },
  heroTitle: {
    color: "#08090A",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0,
    lineHeight: 38,
    marginTop: spacing.xl,
  },
  heroSub: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  bgBubble: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 90,
    height: 150,
    opacity: 0.74,
    position: "absolute",
    right: -56,
    top: 134,
    width: 150,
    zIndex: -1,
  },
  statusCard: {
    marginTop: -2,
    overflow: "hidden",
    paddingBottom: spacing.lg,
  },
  statusHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    paddingRight: 92,
  },
  statusIcon: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 13,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  statusCopy: {
    flex: 1,
  },
  statusTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  statusSub: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  mascotFrame: {
    height: 104,
    position: "absolute",
    right: 4,
    top: 18,
    width: 104,
  },
  mascot: {
    height: "100%",
    resizeMode: "contain",
    width: "100%",
  },
  summaryGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.xl,
    paddingRight: 0,
  },
  infoItem: {
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  infoIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 24,
    height: 43,
    justifyContent: "center",
    width: 43,
  },
  infoValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
    marginTop: spacing.sm,
  },
  infoLabel: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    marginTop: spacing.xl,
    paddingVertical: 18,
    shadowColor: colors.primary,
    shadowOffset: { height: 7, width: 0 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 20,
    fontWeight: "900",
  },
  privacyRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    marginTop: spacing.lg,
  },
  shield: {
    alignItems: "center",
    borderColor: colors.primary,
    borderRadius: 10,
    borderWidth: 2,
    height: 21,
    justifyContent: "center",
    width: 21,
  },
  privacyText: {
    color: colors.muted,
    fontSize: 14,
  },
  trendCard: {
    marginTop: spacing.lg,
  },
  cardTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  softIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  weekGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.lg,
  },
  weekItem: {
    alignItems: "center",
    flex: 1,
  },
  weekCircle: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1.5,
    height: 21,
    justifyContent: "center",
    width: 21,
  },
  weekCircleActive: {
    borderColor: colors.primary,
  },
  weekBar: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 36,
    marginTop: spacing.sm,
    width: 14,
  },
  weekBarActive: {
    backgroundColor: colors.primary,
    height: 47,
  },
  weekBarTall: {
    height: 56,
  },
  weekDate: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.sm,
  },
  weekDay: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  weekDateActive: {
    color: colors.primary,
    fontWeight: "900",
  },
  latestCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  latestLeft: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: spacing.md,
  },
  latestText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  detailButton: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  detailText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: "900",
  },
});
