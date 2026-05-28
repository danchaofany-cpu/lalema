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

const shortHabitLabel = (habit: string) => {
  if (habit.includes("饮水")) return "饮水";
  if (habit.includes("辛辣")) return "辛辣";
  if (habit.includes("油腻")) return "油腻";
  if (habit.includes("蔬果")) return "蔬果";
  if (habit.includes("运动")) return "运动";
  if (habit.includes("熬夜")) return "熬夜";
  if (habit.includes("压力")) return "压力";
  return habit.slice(0, 2);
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
  const windowRecords = useMemo(() => {
    const end = Date.now();
    const start = end - selectedRange * 24 * 60 * 60 * 1000;
    return records.filter((record) => {
      const recordedAt = new Date(record.recordedAt).getTime();
      return recordedAt >= start && recordedAt <= end;
    });
  }, [records, selectedRange]);
  const adviceRecords = useMemo(() => {
    return windowRecords
      .map((record) => ({
        bristolType: record.bristolType,
        color: record.color,
        habits: record.habits,
        recordedAt: record.recordedAt,
        shape: record.shape,
        tendency: record.tendency,
      }));
  }, [windowRecords]);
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
  const reportTitle = selectedRange === 7 ? "这周的状态" : selectedRange === 14 ? "双周对比" : "月度健康报告";
  const chartTitle = selectedRange === 7 ? "本周排便波动" : selectedRange === 14 ? "排便与习惯追踪" : "30天习惯热力地图";
  const idealCount = windowRecords.filter((record) => record.bristolType >= 3 && record.bristolType <= 5).length;
  const wellnessScore = trends.total ? Math.min(96, Math.round(58 + (idealCount / trends.total) * 28 + Math.min(trends.total / selectedRange, 1) * 10)) : 0;
  const insightTitle = recentAdvice?.title ?? (selectedRange === 30 && hasRecords ? "月度状态小结" : hasRecords ? "近期身体信号" : "记录还不多");
  const insightBody =
    recentAdvice?.advice ??
    (hasRecords
      ? selectedRange === 14
        ? "把排便日期和饮食习惯放在一起看，更容易发现哪几天身体有变化。"
        : selectedRange === 30
          ? "坚持记录后，热力图会逐渐显出规律，适合观察长期作息和饮食影响。"
          : "这周的数据还在积累中，先关注记录频次和常见类型变化。"
      : dailyCopy?.trends.lowDataHint ?? "记录一次后，这里会生成近期状态、频率图和温和建议。");

  const countForDay = (date: Date) => records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString()).length;
  const recordsForDay = (date: Date) => records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString());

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

        <Card style={styles.reportCard}>
          <View style={styles.overviewTop}>
            <View>
              <Text style={styles.cardTitle}>{reportTitle}</Text>
              <Text style={styles.overviewText}>{overviewText}</Text>
            </View>
            <View style={styles.mascotFrame}>
              <Image source={trendsMascot} style={styles.mascot} />
            </View>
          </View>
          {hasRecords ? (
            <View style={styles.metricRow}>
              <Metric icon={<CheckSquare color={colors.surfacePure} size={22} strokeWidth={2.5} />} label={selectedRange === 30 ? "打卡次数" : "记录总数"} value={`${trends.total}次`} active />
              <Metric icon={<TextSearch color={colors.primary} size={22} strokeWidth={2.4} />} label={selectedRange === 30 ? "状态评分" : "常见类型"} value={selectedRange === 30 ? `${wellnessScore}分` : `${topType}型`} />
              <Metric icon={<Moon color={colors.warning} size={22} strokeWidth={2.4} />} label="常见时段" value={topTimeKey ? timeLabel[topTimeKey] : "暂无"} tone="yellow" />
            </View>
          ) : null}
        </Card>

        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.cardTitle}>{chartTitle}</Text>
              <Text style={styles.cardHint}>{rangeLabel}共记录{trends.total}次</Text>
            </View>
            {selectedRange === 30 && hasRecords ? (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreValue}>{wellnessScore}</Text>
                <Text style={styles.scoreLabel}>分</Text>
              </View>
            ) : null}
          </View>
          <FrequencyView countForDay={countForDay} days={trendDays} recordsForDay={recordsForDay} selectedRange={selectedRange} />
        </Card>

        <Card style={styles.insightCard}>
          <View style={styles.insightIcon}>
            <NotebookPen color={colors.primaryDark} size={23} strokeWidth={2.5} />
          </View>
          <View style={styles.insightCopy}>
            <Text style={styles.insightTitle}>{insightTitle}</Text>
            <Text style={styles.insightText}>{insightBody}</Text>
            <InsightObservations observations={recentAdvice?.observations} />
            {hasRecords ? (
              <View style={styles.adviceChips}>
                {(recentAdvice?.chips ?? (selectedRange === 14 ? ["饮食", "饮水", "作息"] : ["记录", "类型", "时段"])).map((chip) => (
                  <Text key={chip} style={styles.adviceChip}>{chip}</Text>
                ))}
              </View>
            ) : null}
          </View>
        </Card>

        {hasRecords ? (
          <>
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
        ) : null}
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

function FrequencyView({
  countForDay,
  days,
  recordsForDay,
  selectedRange,
}: {
  countForDay: (date: Date) => number;
  days: Date[];
  recordsForDay: (date: Date) => Array<{ habits: string[] }>;
  selectedRange: TrendWindowDays;
}) {
  if (selectedRange === 7) {
    const counts = days.map((day) => countForDay(day));
    const maxCount = Math.max(...counts, 1);
    return (
      <View style={styles.frequencyClip}>
        <View style={styles.weekChart}>
          {days.map((day, index) => {
            const count = counts[index];
            const active = count > 0;
            const isToday = index === days.length - 1;
            const fillHeight = active ? Math.max(18, Math.round((count / maxCount) * 92)) : 0;
            return (
              <View key={day.toISOString()} style={styles.weekBarGroup}>
                <Text style={[styles.weekBarValue, active && styles.activeText]}>{active ? count : ""}</Text>
                <View style={[styles.weekBarTrack, isToday && styles.weekBarTrackToday]}>
                  {active ? <View style={[styles.weekBarFill, { height: fillHeight }]} /> : null}
                </View>
                <Text style={[styles.weekDate, isToday && styles.activeText]}>{formatDay(day).split("/")[1]}</Text>
                <Text style={[styles.weekLabel, isToday && styles.activeText]}>{isToday ? "今天" : weekdays[day.getDay()].replace("周", "")}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  const columns = 7;
  const rows = chunkDays(days, columns);

  if (selectedRange === 14) {
    return (
      <View style={styles.calendarFrequency}>
        <View style={styles.frequencyLegend}>
          <Text style={styles.frequencyLegendText}>两周节点越深，代表记录越多</Text>
          <View style={styles.legendDots}>
            <View style={[styles.legendDot, styles.dayCellFillEmpty]} />
            <View style={[styles.legendDot, styles.dayCellFillSingle]} />
            <View style={[styles.legendDot, styles.dayCellFillMulti]} />
          </View>
        </View>
        <View style={styles.fourteenGrid}>
          {days.map((day, index) => {
            const dayRecords = recordsForDay(day);
            const count = dayRecords.length;
            const level = activityLevel(count);
            const isToday = index === days.length - 1;
            const firstHabit = dayRecords.flatMap((record) => record.habits)[0];
            return (
              <View key={day.toISOString()} style={styles.fourteenNode}>
                <View
                  style={[
                    styles.fourteenCircle,
                    level === "empty" && styles.dayCellFillEmpty,
                    level === "single" && styles.dayCellFillSingle,
                    level === "multi" && styles.dayCellFillMulti,
                    isToday && styles.dayCellToday,
                  ]}
                >
                  <Text style={[styles.fourteenDate, level !== "empty" && styles.dayCellDateActive, level === "multi" && styles.dayCellTextStrong]}>{formatDayNumber(day)}</Text>
                </View>
                <Text style={[styles.fourteenWeek, isToday && styles.activeText]}>{isToday ? "今" : weekdays[day.getDay()].replace("周", "")}</Text>
                {firstHabit ? <Text style={styles.habitTag} numberOfLines={1}>{shortHabitLabel(firstHabit)}</Text> : <View style={styles.habitPlaceholder} />}
              </View>
            );
          })}
        </View>
        <Text style={styles.frequencyFootnote}>习惯标签取当天记录里的第一项，用来观察饮食与排便是否有关联。</Text>
      </View>
    );
  }

  return (
    <View style={styles.calendarFrequency}>
      <View style={styles.frequencyLegend}>
        <Text style={styles.frequencyLegendText}>近30天记录热力</Text>
        <View style={styles.legendDots}>
          <View style={[styles.legendDot, styles.dayCellFillEmpty]} />
          <View style={[styles.legendDot, styles.dayCellFillSingle]} />
          <View style={[styles.legendDot, styles.dayCellFillMulti]} />
        </View>
      </View>
      <View style={[styles.dayGrid, styles.dayGridThirty]}>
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
                    styles.dayCellThirty,
                    level === "empty" && styles.dayCellFillEmpty,
                    level === "single" && styles.dayCellFillSingle,
                    level === "multi" && styles.dayCellFillMulti,
                    isToday && styles.dayCellToday,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayCellDate,
                      styles.dayCellDateCompact,
                      level !== "empty" && styles.dayCellDateActive,
                      level === "multi" && styles.dayCellTextStrong,
                    ]}
                  >
                    {formatDayNumber(day)}
                  </Text>
                </View>
              );
            })}
            {Array.from({ length: columns - row.length }).map((_, fillerIndex) => (
              <View key={`filler-${rowIndex}-${fillerIndex}`} style={[styles.dayCell, styles.dayCellThirty, styles.dayCellFiller]} />
            ))}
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
  reportCard: {
    backgroundColor: colors.surface,
    borderColor: "rgba(137,181,154,0.18)",
    overflow: "hidden",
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
  chartCard: {
    gap: spacing.lg,
    overflow: "hidden",
  },
  chartHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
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
    fontSize: 13,
    marginTop: spacing.xs,
  },
  scoreBadge: {
    alignItems: "baseline",
    backgroundColor: colors.primaryMuted,
    borderColor: "rgba(137,181,154,0.45)",
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  scoreValue: {
    color: colors.primaryDark,
    fontSize: 22,
    fontWeight: "900",
  },
  scoreLabel: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "900",
  },
  insightCard: {
    alignItems: "flex-start",
    backgroundColor: colors.surfacePure,
    borderColor: "rgba(137,181,154,0.24)",
    flexDirection: "row",
    gap: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
  },
  insightIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 18,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  insightCopy: {
    flex: 1,
  },
  insightTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  insightText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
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
  weekChart: {
    alignItems: "flex-end",
    flexDirection: "row",
    height: 166,
    justifyContent: "space-between",
    minWidth: "100%",
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  weekBarGroup: {
    alignItems: "center",
    flex: 1,
  },
  weekBarValue: {
    color: colors.subtle,
    fontSize: 12,
    fontWeight: "900",
    height: 18,
  },
  weekBarTrack: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.pill,
    height: 100,
    justifyContent: "flex-end",
    overflow: "hidden",
    width: 14,
  },
  weekBarTrackToday: {
    borderColor: colors.primary,
    borderWidth: 1,
  },
  weekBarFill: {
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    width: "100%",
  },
  weekDate: {
    color: colors.subtle,
    fontSize: 11,
    fontWeight: "800",
    marginTop: spacing.md,
  },
  weekLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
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
  fourteenGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  fourteenNode: {
    alignItems: "center",
    marginBottom: 12,
    width: "11.75%",
  },
  fourteenCircle: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 17,
    borderWidth: 1.5,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  fourteenDate: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
  },
  fourteenWeek: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "800",
    marginTop: 5,
  },
  habitTag: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 9,
    fontWeight: "800",
    marginTop: 4,
    maxWidth: 42,
    overflow: "hidden",
    paddingHorizontal: 3,
    paddingVertical: 2,
    textAlign: "center",
  },
  habitPlaceholder: {
    height: 17,
    marginTop: 4,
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
  dayCellFiller: {
    backgroundColor: "transparent",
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
