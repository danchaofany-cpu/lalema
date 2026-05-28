import { buildTrendWindow, type BristolType, type DailyCopyResponse, type RecentAdviceResponse, type TrendWindowDays } from "@lalema/shared";
import { CalendarDays, CheckSquare, Moon, NotebookPen, Sunrise, Sun, Sunset, TextSearch } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchDailyCopy, fetchRecentAdvice } from "../src/api/aiClient";
import { BottomSheetModal } from "../src/components/BottomSheetModal";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const trendsMascot = require("../assets/mascot/trends.png");

const bristolTypes: BristolType[] = [1, 2, 3, 4, 5, 6, 7];
const rangeOptions: TrendWindowDays[] = [7, 14, 30];
const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const timeLabel = {
  morning: "清晨",
  afternoon: "白天",
  evening: "傍晚",
  night: "夜间",
};

const timeCards = [
  { key: "afternoon", label: "白天", Icon: Sun },
  { key: "evening", label: "傍晚", Icon: Sunset },
  { key: "night", label: "夜间", Icon: Moon },
  { key: "morning", label: "清晨", Icon: Sunrise },
] as const;

const recentDays = (days: TrendWindowDays) => {
  const today = new Date();
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (days - 1 - index));
    return date;
  });
};

const formatDay = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;
const formatDayNumber = (date: Date) => `${date.getDate()}`;

const chunkDays = <T,>(items: T[], size: number) => {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
};

const activityLevel = (count: number) => {
  if (count <= 0) return "empty";
  if (count === 1) return "single";
  return "multi";
};

export default function TrendsScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const [selectedRange, setSelectedRange] = useState<TrendWindowDays>(7);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [dailyCopy, setDailyCopy] = useState<DailyCopyResponse | null>(null);
  const [recentAdvice, setRecentAdvice] = useState<RecentAdviceResponse | null>(null);
  const trends = useMemo(() => buildTrendWindow(records, selectedRange), [records, selectedRange]);
  const trendDays = useMemo(() => recentDays(selectedRange), [selectedRange]);
  const adviceRecords = useMemo(() => {
    const end = Date.now();
    const start = end - selectedRange * 24 * 60 * 60 * 1000;
    return records
      .filter((record) => {
        const recordedAt = new Date(record.recordedAt).getTime();
        return recordedAt >= start && recordedAt <= end;
      })
      .map((record) => ({
        bristolType: record.bristolType,
        color: record.color,
        habits: record.habits,
        recordedAt: record.recordedAt,
        shape: record.shape,
        tendency: record.tendency,
      }));
  }, [records, selectedRange]);
  const total = Math.max(trends.total, 1);
  const hasRecords = trends.total > 0;
  const hasEnoughData = trends.total >= 5;
  const topType = bristolTypes.reduce((best, type) => (trends.bristolDistribution[type] > trends.bristolDistribution[best] ? type : best), 4);
  const topTimeKey = Object.entries(trends.timeOfDayDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] as keyof typeof timeLabel | undefined;
  const rangeLabel = `近${selectedRange}天`;
  const overviewText = hasRecords
    ? hasEnoughData
      ? trends.summary
      : `${rangeLabel}记录 ${trends.total} 次。继续记录几天后，更容易看出规律。`
    : `${rangeLabel}还没有留下记录，去记一次来看看排便规律吧。`;

  const countForDay = (date: Date) => records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString()).length;

  useEffect(() => {
    let active = true;
    fetchDailyCopy()
      .then((copy) => {
        if (active) {
          setDailyCopy(copy);
        }
      })
      .catch(() => {
        if (active) {
          setDailyCopy(null);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchRecentAdvice({ records: adviceRecords, windowDays: selectedRange })
      .then((advice) => {
        if (active) {
          setRecentAdvice(advice);
        }
      })
      .catch(() => {
        if (active) {
          setRecentAdvice(null);
        }
      });
    return () => {
      active = false;
    };
  }, [adviceRecords, selectedRange]);

  return (
    <>
      <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>趋势</Text>
            <Text style={styles.subtitle}>{dailyCopy?.trends.subtitle ?? "看看最近的记录规律"}</Text>
          </View>
          <Pressable accessibilityLabel="选择统计范围" hitSlop={8} onPress={() => setCalendarVisible(true)} style={styles.roundButton}>
            <CalendarDays color={colors.primary} size={25} strokeWidth={2.6} />
          </Pressable>
        </View>

        <View style={styles.segment}>
          {rangeOptions.map((range) => {
            const active = range === selectedRange;
            return (
              <Pressable
                accessibilityRole="button"
                key={range}
                onPress={() => setSelectedRange(range)}
                style={[styles.segmentButton, active && styles.segmentButtonActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>近{range}天</Text>
              </Pressable>
            );
          })}
        </View>

        <Card style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View>
              <Text style={styles.cardTitle}>{selectedRange === 7 ? "本周概览" : `${rangeLabel}概览`}</Text>
              <Text style={styles.overviewText}>{overviewText}</Text>
            </View>
            <View style={styles.mascotFrame}>
              <Image source={trendsMascot} style={styles.mascot} />
            </View>
          </View>
          {hasRecords ? (
            <View style={styles.metricRow}>
              <Metric icon={<CheckSquare color={colors.surfacePure} size={22} strokeWidth={2.5} />} label="记录总数" value={`${trends.total}次`} active />
              <Metric icon={<TextSearch color={colors.primary} size={22} strokeWidth={2.4} />} label="常见类型" value={`${topType}型`} />
              <Metric icon={<Moon color={colors.warning} size={22} strokeWidth={2.4} />} label="常见时段" value={topTimeKey ? timeLabel[topTimeKey] : "暂无"} tone="yellow" />
            </View>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>排便频率</Text>
          <Text style={styles.cardHint}>{rangeLabel}共记录{trends.total}次</Text>
          <FrequencyView countForDay={countForDay} days={trendDays} selectedRange={selectedRange} />
        </Card>

        {!hasEnoughData ? (
          <Card style={styles.lowDataCard}>
            <View style={styles.lowDataIcon}>
              <NotebookPen color={colors.primary} size={28} strokeWidth={2.5} />
            </View>
            <View style={styles.lowDataCopy}>
              <Text style={styles.lowDataTitle}>{recentAdvice?.title ?? "记录还不多"}</Text>
              <Text style={styles.lowDataBody}>{recentAdvice?.advice ?? dailyCopy?.trends.lowDataHint ?? "再连续记录几天后，类型分布、颜色变化和常见时段会更有参考价值。现在先把每次记录留住就很好。"}</Text>
              <InsightObservations observations={recentAdvice?.observations} />
            </View>
          </Card>
        ) : (
          <>
            <Card style={styles.adviceCard}>
              <Text style={styles.adviceTitle}>{recentAdvice?.title ?? "最近建议"}</Text>
              <Text style={styles.adviceText}>{recentAdvice?.advice ?? dailyCopy?.trends.enoughDataHint ?? "看看类型、颜色和时段有没有变化。"}</Text>
              <InsightObservations observations={recentAdvice?.observations} />
              <View style={styles.adviceChips}>
                {(recentAdvice?.chips ?? ["饮水", "作息", "饮食"]).map((chip) => (
                  <Text key={chip} style={styles.adviceChip}>{chip}</Text>
                ))}
              </View>
            </Card>

            <Card style={styles.card}>
              <Text style={styles.cardTitle}>Bristol 类型分布</Text>
              <View style={styles.bristolBlock}>
                <View style={styles.donut}>
                  <View style={styles.donutCenter}>
                    <Text style={styles.donutType}>{topType}型</Text>
                    <Text style={styles.donutPercent}>{Math.round((trends.bristolDistribution[topType] / total) * 100)}%</Text>
                  </View>
                </View>
                <View style={styles.distList}>
                  {bristolTypes.map((type) => {
                    const percent = Math.round((trends.bristolDistribution[type] / total) * 100);
                    return (
                      <View key={type} style={styles.distRow}>
                        <Text style={[styles.distLabel, type === topType && styles.activeText]}>{type}型</Text>
                        <View style={styles.track}>
                          <View style={[styles.fill, type === topType && styles.fillActive, { width: `${percent}%` }]} />
                        </View>
                        <Text style={[styles.percent, type === topType && styles.activeText]}>{percent}%</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </Card>

            <Card style={styles.card}>
              <Text style={styles.cardTitle}>时段分布</Text>
              <View style={styles.timeGrid}>
                {timeCards.map(({ key, label, Icon }) => {
                  const value = trends.timeOfDayDistribution[key];
                  const percent = Math.round((value / total) * 100);
                  const active = key === topTimeKey;
                  return (
                    <View key={key} style={[styles.timeCard, active && styles.timeCardActive]}>
                      <Icon color={active ? colors.primary : colors.warning} size={27} strokeWidth={2.5} />
                      <Text style={[styles.timeLabel, active && styles.activeText]}>{label}</Text>
                      <Text style={[styles.timeValue, active && styles.activeText]}>{percent}%</Text>
                    </View>
                  );
                })}
              </View>
            </Card>
          </>
        )}
      </ScrollView>
      <TrendRangeSheet
        onClose={() => setCalendarVisible(false)}
        onSelect={(range) => {
          setSelectedRange(range);
          setCalendarVisible(false);
        }}
        selectedRange={selectedRange}
        visible={calendarVisible}
      />
    </>
  );
}

function Metric({ icon, label, value, active = false, tone = "green" }: { icon: React.ReactNode; label: string; value: string; active?: boolean; tone?: "green" | "yellow" }) {
  return (
    <View style={styles.metric}>
      <View style={[styles.metricIcon, active && styles.metricIconActive, tone === "yellow" && styles.metricIconYellow]}>{icon}</View>
      <View style={styles.metricCopy}>
        <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
          {value}
        </Text>
        <Text style={styles.metricLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
          {label}
        </Text>
      </View>
    </View>
  );
}

function FrequencyView({ countForDay, days, selectedRange }: { countForDay: (date: Date) => number; days: Date[]; selectedRange: TrendWindowDays }) {
  if (selectedRange === 7) {
    return (
      <View style={styles.frequencyClip}>
        <View style={styles.frequencyChart}>
          {days.map((day, index) => {
            const count = countForDay(day);
            const active = count > 0;
            const isToday = index === days.length - 1;
            return (
              <View key={day.toISOString()} style={[styles.freqItem, styles.freqItemFit]}>
                <Text style={[styles.freqCount, active && styles.activeText]}>{count}</Text>
                <View style={[styles.freqBar, isToday && styles.freqBarToday, active && styles.freqBarActive, count > 1 && styles.freqBarTall]} />
                <Text style={[styles.freqDate, isToday && styles.activeText]}>{formatDay(day)}</Text>
                <Text style={[styles.freqWeek, isToday && styles.activeText]}>{isToday ? "今天" : weekdays[day.getDay()]}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  const columns = selectedRange === 14 ? 7 : 10;
  const rows = chunkDays(days, columns);

  return (
    <View style={styles.calendarFrequency}>
      <View style={styles.frequencyLegend}>
        <Text style={styles.frequencyLegendText}>{selectedRange === 14 ? "两周记录分布" : "近30天记录热力"}</Text>
        <View style={styles.legendDots}>
          <View style={[styles.legendDot, styles.dayCellFillEmpty]} />
          <View style={[styles.legendDot, styles.dayCellFillSingle]} />
          <View style={[styles.legendDot, styles.dayCellFillMulti]} />
        </View>
      </View>
      <View style={[styles.dayGrid, selectedRange === 14 ? styles.dayGridFourteen : styles.dayGridThirty]}>
        {rows.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.dayGridRow}>
            {row.map((day, columnIndex) => {
              const count = countForDay(day);
              const level = activityLevel(count);
              const isToday = rowIndex === rows.length - 1 && columnIndex === row.length - 1;
              return (
                <View
                  key={day.toISOString()}
                  style={[
                    styles.dayCell,
                    selectedRange === 14 ? styles.dayCellFourteen : styles.dayCellThirty,
                    level === "empty" && styles.dayCellFillEmpty,
                    level === "single" && styles.dayCellFillSingle,
                    level === "multi" && styles.dayCellFillMulti,
                    isToday && styles.dayCellToday,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayCellDate,
                      selectedRange === 30 && styles.dayCellDateCompact,
                      level !== "empty" && styles.dayCellDateActive,
                      level === "multi" && styles.dayCellTextStrong,
                    ]}
                  >
                    {formatDayNumber(day)}
                  </Text>
                  {selectedRange === 14 ? <Text style={[styles.dayCellWeek, isToday && styles.activeText]}>{isToday ? "今天" : weekdays[day.getDay()].replace("周", "")}</Text> : null}
                  {selectedRange === 14 && count > 0 ? <Text style={[styles.dayCellCount, level === "multi" && styles.dayCellTextStrong]}>{count}</Text> : null}
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <Text style={styles.frequencyFootnote}>颜色越深代表当天记录越多，今天用描边标出。</Text>
    </View>
  );
}

function InsightObservations({ observations }: { observations?: string[] }) {
  if (!observations?.length) {
    return null;
  }

  return (
    <View style={styles.observationList}>
      {observations.slice(0, 2).map((item) => (
        <View key={item} style={styles.observationItem}>
          <View style={styles.observationDot} />
          <Text style={styles.observationText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function TrendRangeSheet({ onClose, onSelect, selectedRange, visible }: { onClose: () => void; onSelect: (range: TrendWindowDays) => void; selectedRange: TrendWindowDays; visible: boolean }) {
  return (
    <BottomSheetModal dimOpacity={0.2} intensity={16} onClose={onClose} sheetStyle={styles.calendarSheet} visible={visible}>
        <View style={styles.calendarHandle} />
        <Text style={styles.calendarTitle}>统计范围</Text>
        <Text style={styles.calendarDesc}>当前统计截止到今天。选择一个时间范围，趋势页会同步刷新。</Text>
        <View style={styles.calendarOptions}>
          {rangeOptions.map((range) => {
            const active = range === selectedRange;
            return (
              <Pressable key={range} onPress={() => onSelect(range)} style={[styles.calendarOption, active && styles.calendarOptionActive]}>
                <Text style={[styles.calendarOptionText, active && styles.calendarOptionTextActive]}>近{range}天</Text>
              </Pressable>
            );
          })}
        </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    gap: spacing.lg,
    paddingBottom: 120,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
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
  segment: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    padding: 2,
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: radii.md,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 10,
  },
  segmentButtonActive: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  segmentText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
    textAlign: "center",
  },
  segmentTextActive: {
    color: colors.primary,
    fontWeight: "900",
    textAlign: "center",
  },
  overviewCard: {
    overflow: "hidden",
  },
  overviewTop: {
    minHeight: 90,
  },
  mascotFrame: {
    height: 86,
    position: "absolute",
    right: 0,
    top: -8,
    width: 86,
  },
  mascot: {
    height: "100%",
    resizeMode: "contain",
    width: "100%",
  },
  card: {
    gap: spacing.md,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  overviewText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 20,
    marginTop: spacing.md,
    maxWidth: 208,
  },
  metricRow: {
    flexDirection: "row",
    gap: 7,
    marginTop: spacing.md,
  },
  metric: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: spacing.xs,
    minHeight: 88,
    paddingHorizontal: 4,
    paddingVertical: spacing.sm,
  },
  metricIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  metricIconActive: {
    backgroundColor: colors.primary,
  },
  metricIconYellow: {
    backgroundColor: colors.yellowMuted,
  },
  metricCopy: {
    alignItems: "center",
    width: "100%",
  },
  metricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
    textAlign: "center",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  cardHint: {
    color: colors.muted,
    fontSize: 15,
    marginTop: -spacing.xs,
  },
  lowDataCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  lowDataIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  lowDataCopy: {
    flex: 1,
  },
  lowDataTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  lowDataBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  adviceCard: {
    backgroundColor: colors.primaryMuted,
    borderColor: "rgba(67,180,85,0.18)",
    gap: spacing.sm,
  },
  adviceTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  adviceText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  observationList: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  observationItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  observationDot: {
    backgroundColor: colors.primary,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  observationText: {
    color: colors.text,
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },
  adviceChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  adviceChip: {
    backgroundColor: colors.surfacePure,
    borderRadius: radii.pill,
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  frequencyClip: {
    marginHorizontal: -4,
  },
  frequencyChart: {
    alignItems: "flex-end",
    flexDirection: "row",
    height: 136,
    justifyContent: "space-between",
    minWidth: "100%",
    paddingHorizontal: 4,
  },
  freqItem: {
    alignItems: "center",
  },
  freqItemFit: {
    flex: 1,
  },
  freqCount: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },
  freqBar: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 36,
    marginTop: spacing.sm,
    width: 14,
  },
  freqBarToday: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  freqBarActive: {
    backgroundColor: colors.primary,
    height: 48,
  },
  freqBarTall: {
    height: 64,
  },
  freqDate: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.md,
  },
  freqWeek: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  activeText: {
    color: colors.primary,
    fontWeight: "900",
  },
  calendarFrequency: {
    gap: spacing.md,
  },
  frequencyLegend: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  frequencyLegendText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
  },
  legendDots: {
    flexDirection: "row",
    gap: 5,
  },
  legendDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  dayGrid: {
    gap: spacing.sm,
  },
  dayGridFourteen: {
    minHeight: 142,
  },
  dayGridThirty: {
    minHeight: 104,
  },
  dayGridRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  dayCell: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: "center",
  },
  dayCellFourteen: {
    aspectRatio: 0.92,
    flex: 1,
  },
  dayCellThirty: {
    aspectRatio: 1,
    borderRadius: 11,
    flex: 1,
  },
  dayCellFillEmpty: {
    backgroundColor: colors.surfaceSoft,
  },
  dayCellFillSingle: {
    backgroundColor: colors.primaryMuted,
  },
  dayCellFillMulti: {
    backgroundColor: colors.primary,
  },
  dayCellToday: {
    borderColor: colors.primary,
  },
  dayCellDate: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
  },
  dayCellDateCompact: {
    fontSize: 11,
  },
  dayCellDateActive: {
    color: colors.text,
  },
  dayCellWeek: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 2,
  },
  dayCellCount: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: "900",
    marginTop: 2,
  },
  dayCellTextStrong: {
    color: colors.surfacePure,
  },
  frequencyFootnote: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  bristolBlock: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  donut: {
    alignItems: "center",
    borderColor: colors.primary,
    borderRadius: 50,
    borderWidth: 15,
    height: 100,
    justifyContent: "center",
    width: 100,
  },
  donutCenter: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 40,
    height: 68,
    justifyContent: "center",
    width: 68,
  },
  donutType: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  donutPercent: {
    color: colors.muted,
    fontSize: 17,
    marginTop: 2,
  },
  distList: {
    flex: 1,
    gap: spacing.sm,
  },
  distRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  distLabel: {
    color: colors.muted,
    fontSize: 13,
    width: 34,
  },
  track: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    flex: 1,
    height: 8,
  },
  fill: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 8,
  },
  fillActive: {
    backgroundColor: colors.primary,
  },
  percent: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "right",
    width: 34,
  },
  timeGrid: {
    flexDirection: "row",
    gap: 7,
  },
  timeCard: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: spacing.md,
  },
  timeCardActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  timeLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
    marginTop: spacing.sm,
  },
  timeValue: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  calendarSheet: {
    backgroundColor: colors.surfacePure,
    borderRadius: 24,
    bottom: 104,
    left: 16,
    padding: spacing.xl,
    position: "absolute",
    right: 16,
    shadowColor: colors.shadow,
    shadowOpacity: 0.2,
    shadowRadius: 24,
  },
  calendarHandle: {
    alignSelf: "center",
    backgroundColor: colors.border,
    borderRadius: 2,
    height: 4,
    marginBottom: spacing.lg,
    width: 42,
  },
  calendarTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
    textAlign: "center",
  },
  calendarDesc: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  calendarOptions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  calendarOption: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: 12,
  },
  calendarOptionActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  calendarOptionText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800",
  },
  calendarOptionTextActive: {
    color: colors.primary,
    fontWeight: "900",
  },
});
