import { buildTrendWindow, type BowelRecord, type BristolType, type DailyCopyResponse, type RecentAdviceResponse, type TrendWindowDays } from "@lalema/shared";
import { CalendarDays, NotebookPen, TrendingUp } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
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
const dateKey = (date: Date) => date.toDateString();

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

const idealShare = (records: BowelRecord[]) => {
  if (!records.length) {
    return 0;
  }
  const idealCount = records.filter((record) => record.bristolType >= 3 && record.bristolType <= 5).length;
  return Math.round((idealCount / records.length) * 100);
};

const mostCommonHabit = (records: BowelRecord[]) => {
  const counts = new Map<string, number>();
  records.flatMap((record) => record.habits).forEach((habit) => counts.set(habit, (counts.get(habit) ?? 0) + 1));
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

export default function TrendsScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const [selectedRange, setSelectedRange] = useState<TrendWindowDays>(7);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [dailyCopy, setDailyCopy] = useState<DailyCopyResponse | null>(null);
  const [recentAdvice, setRecentAdvice] = useState<RecentAdviceResponse | null>(null);
  const [segmentWidth, setSegmentWidth] = useState(0);
  const rangeIndex = rangeOptions.indexOf(selectedRange);
  const rangeProgress = useRef(new Animated.Value(rangeIndex)).current;
  const contentProgress = useRef(new Animated.Value(1)).current;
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
  const recordsByDay = useMemo(() => {
    const grouped = new Map<string, BowelRecord[]>();
    records.forEach((record) => {
      const key = dateKey(new Date(record.recordedAt));
      grouped.set(key, [...(grouped.get(key) ?? []), record]);
    });
    return grouped;
  }, [records]);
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
  const chartTitle = selectedRange === 7 ? "本周排便波动" : selectedRange === 14 ? "排便与习惯追踪" : "30天排便节律";
  const idealCount = windowRecords.filter((record) => record.bristolType >= 3 && record.bristolType <= 5).length;
  const wellnessScore = trends.total ? Math.min(96, Math.round(58 + (idealCount / trends.total) * 28 + Math.min(trends.total / selectedRange, 1) * 10)) : 0;
  const windowIdealShare = idealShare(windowRecords);
  const dryCount = windowRecords.filter((record) => record.tendency === "偏干").length;
  const topHabit = mostCommonHabit(windowRecords);
  const fortnightComparison = useMemo(() => {
    const previousDays = trendDays.slice(0, 7);
    const currentDays = trendDays.slice(7, 14);
    const previousRecords = previousDays.flatMap((day) => recordsByDay.get(dateKey(day)) ?? []);
    const currentRecords = currentDays.flatMap((day) => recordsByDay.get(dateKey(day)) ?? []);
    const countDelta = currentRecords.length - previousRecords.length;
    const idealDelta = idealShare(currentRecords) - idealShare(previousRecords);
    return {
      countDelta,
      currentCount: currentRecords.length,
      currentIdealShare: idealShare(currentRecords),
      idealDelta,
      previousCount: previousRecords.length,
      previousIdealShare: idealShare(previousRecords),
    };
  }, [recordsByDay, trendDays]);
  const insightTitle = recentAdvice?.title ?? (selectedRange === 30 && hasRecords ? "月度状态小结" : hasRecords ? "近期身体信号" : "记录还不多");
  const insightBody =
    recentAdvice?.advice ??
    (hasRecords
      ? selectedRange === 14
        ? "把排便日期和饮食习惯放在一起看，更容易发现哪几天身体有变化。"
        : selectedRange === 30
          ? "坚持记录后，节律带会逐渐显出规律，适合观察长期作息和饮食影响。"
          : "这周的数据还在积累中，先关注记录频次和常见类型变化。"
      : dailyCopy?.trends.lowDataHint ?? "记录一次后，这里会生成近期状态、频率图和温和建议。");

  const recordsForDay = (date: Date) => recordsByDay.get(dateKey(date)) ?? [];
  const segmentButtonWidth = segmentWidth > 0 ? (segmentWidth - 4) / rangeOptions.length : 0;
  const segmentTranslateX = rangeProgress.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, segmentButtonWidth, segmentButtonWidth * 2],
  });
  const contentTranslateY = contentProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  useEffect(() => {
    Animated.spring(rangeProgress, {
      damping: 14,
      mass: 0.86,
      stiffness: 190,
      toValue: rangeIndex,
      useNativeDriver: true,
    }).start();
    contentProgress.setValue(0);
    Animated.timing(contentProgress, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [contentProgress, rangeIndex, rangeProgress]);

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

        <View onLayout={(event) => setSegmentWidth(event.nativeEvent.layout.width)} style={styles.segment}>
          {segmentButtonWidth > 0 ? <Animated.View pointerEvents="none" style={[styles.segmentIndicator, { transform: [{ translateX: segmentTranslateX }], width: segmentButtonWidth }]} /> : null}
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

        <Animated.View style={[styles.rangeContent, { opacity: contentProgress, transform: [{ translateY: contentTranslateY }] }]}>
          {selectedRange === 7 ? (
            <WeeklyReportCard
              dryCount={dryCount}
              hasRecords={hasRecords}
              overviewText={overviewText}
              topHabit={topHabit}
              topTime={topTimeKey ? timeLabel[topTimeKey] : "暂无"}
              topType={topType}
              total={trends.total}
            />
          ) : selectedRange === 14 ? (
            <FortnightReportCard comparison={fortnightComparison} hasRecords={hasRecords} overviewText={overviewText} />
          ) : (
            <MonthlyReportCard
              hasRecords={hasRecords}
              idealShare={windowIdealShare}
              overviewText={overviewText}
              score={wellnessScore}
              topTime={topTimeKey ? timeLabel[topTimeKey] : "暂无"}
              total={trends.total}
            />
          )}

          <Card style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={styles.cardTitle}>{chartTitle}</Text>
                <Text style={styles.cardHint}>{rangeLabel}共记录{trends.total}次</Text>
              </View>
            </View>
            <FrequencyView days={trendDays} rangeRecords={windowRecords} recordsForDay={recordsForDay} selectedRange={selectedRange} />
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
        </Animated.View>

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

function WeeklyReportCard({
  dryCount,
  hasRecords,
  overviewText,
  topHabit,
  topTime,
  topType,
  total,
}: {
  dryCount: number;
  hasRecords: boolean;
  overviewText: string;
  topHabit: string | null;
  topTime: string;
  topType: BristolType;
  total: number;
}) {
  return (
    <Card style={styles.weekReportCard}>
      <View style={styles.weekReportHeader}>
        <View style={styles.reportCopy}>
          <Text style={styles.cardTitle}>这周的状态</Text>
          <Text style={styles.overviewText}>{overviewText}</Text>
        </View>
        <Image source={trendsMascot} style={styles.weekMascot} />
      </View>
      {hasRecords ? (
        <View style={styles.weekStatusBody}>
          <View style={styles.weekCountBadge}>
            <Text style={styles.weekCountValue}>{total}</Text>
            <Text style={styles.weekCountLabel}>次记录</Text>
          </View>
          <View style={styles.weekSignals}>
            <View style={styles.weekSignalRow}>
              <Text style={styles.weekSignalLabel}>常见形态</Text>
              <Text style={styles.weekSignalValue}>{topType}型</Text>
            </View>
            <View style={styles.weekSignalRow}>
              <Text style={styles.weekSignalLabel}>常见时段</Text>
              <Text style={styles.weekSignalValue}>{topTime}</Text>
            </View>
            <View style={styles.weekSignalRow}>
              <Text style={styles.weekSignalLabel}>本周留意</Text>
              <Text style={styles.weekSignalValue}>{dryCount > 0 ? `${dryCount}次偏干` : topHabit ? shortHabitLabel(topHabit) : "状态平稳"}</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.emptyReportStrip}>
          <NotebookPen color={colors.primary} size={20} strokeWidth={2.4} />
          <Text style={styles.emptyReportText}>记录一次后，这里会生成本周状态。</Text>
        </View>
      )}
    </Card>
  );
}

function FortnightReportCard({
  comparison,
  hasRecords,
  overviewText,
}: {
  comparison: {
    countDelta: number;
    currentCount: number;
    currentIdealShare: number;
    idealDelta: number;
    previousCount: number;
    previousIdealShare: number;
  };
  hasRecords: boolean;
  overviewText: string;
}) {
  const countDeltaText = comparison.countDelta > 0 ? `+${comparison.countDelta}` : String(comparison.countDelta);
  const idealDeltaText = comparison.idealDelta > 0 ? `+${comparison.idealDelta}%` : `${comparison.idealDelta}%`;

  return (
    <Card style={styles.fortnightReportCard}>
      <View style={styles.fortnightHeader}>
        <View style={styles.reportCopy}>
          <Text style={styles.cardTitle}>双周对比</Text>
          <Text style={styles.overviewText}>{overviewText}</Text>
        </View>
        <View style={styles.compareMark}>
          <TrendingUp color={colors.primaryDark} size={24} strokeWidth={2.5} />
        </View>
      </View>
      <View style={styles.comparePanel}>
        <View style={styles.compareColumn}>
          <Text style={styles.compareLabel}>前7天</Text>
          <Text style={styles.compareValue}>{comparison.previousCount}次</Text>
          <Text style={styles.compareMeta}>正常 {comparison.previousIdealShare}%</Text>
        </View>
        <View style={styles.compareBridge}>
          <Text style={[styles.compareDelta, comparison.countDelta >= 0 ? styles.compareDeltaPositive : styles.compareDeltaCalm]}>{hasRecords ? countDeltaText : "--"}</Text>
          <Text style={styles.compareBridgeText}>记录变化</Text>
        </View>
        <View style={[styles.compareColumn, styles.compareColumnActive]}>
          <Text style={styles.compareLabel}>后7天</Text>
          <Text style={styles.compareValue}>{comparison.currentCount}次</Text>
          <Text style={styles.compareMeta}>正常 {comparison.currentIdealShare}%</Text>
        </View>
      </View>
      <View style={styles.compareFoot}>
        <Text style={styles.compareFootText}>{hasRecords ? `正常形态变化 ${idealDeltaText}` : "双周记录积累后，会显示变化方向。"}</Text>
      </View>
    </Card>
  );
}

function MonthlyReportCard({
  hasRecords,
  idealShare,
  overviewText,
  score,
  topTime,
  total,
}: {
  hasRecords: boolean;
  idealShare: number;
  overviewText: string;
  score: number;
  topTime: string;
  total: number;
}) {
  return (
    <Card style={styles.monthReportCard}>
      <View style={styles.monthTop}>
        <View style={styles.monthScoreRing}>
          <Text style={styles.monthScoreValue}>{hasRecords ? score : "--"}</Text>
          <Text style={styles.monthScoreLabel}>月度分</Text>
        </View>
        <View style={styles.monthCopy}>
          <Text style={styles.cardTitle}>月度健康报告</Text>
          <Text style={styles.monthText}>{overviewText}</Text>
        </View>
        <Image source={trendsMascot} style={styles.monthMascot} />
      </View>
      <View style={styles.monthBadgeRow}>
        <View style={styles.monthBadge}>
          <Text style={styles.monthBadgeValue}>{total}次</Text>
          <Text style={styles.monthBadgeLabel}>记录</Text>
        </View>
        <View style={styles.monthBadge}>
          <Text style={styles.monthBadgeValue}>{idealShare}%</Text>
          <Text style={styles.monthBadgeLabel}>正常占比</Text>
        </View>
        <View style={styles.monthBadge}>
          <Text style={styles.monthBadgeValue}>{topTime}</Text>
          <Text style={styles.monthBadgeLabel}>常见时段</Text>
        </View>
      </View>
    </Card>
  );
}

function FrequencyView({
  days,
  rangeRecords,
  recordsForDay,
  selectedRange,
}: {
  days: Date[];
  rangeRecords: BowelRecord[];
  recordsForDay: (date: Date) => BowelRecord[];
  selectedRange: TrendWindowDays;
}) {
  const rangeRecordIds = new Set(rangeRecords.map((record) => record.id));
  const scopedRecordsForDay = (date: Date) => recordsForDay(date).filter((record) => rangeRecordIds.has(record.id));

  if (selectedRange === 7) {
    const counts = days.map((day) => scopedRecordsForDay(day).length);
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
          {rows.map((row, rowIndex) => (
            <View key={`week-${rowIndex}`} style={styles.fourteenRow}>
              {row.map((day, columnIndex) => {
                const dayRecords = scopedRecordsForDay(day);
                const count = dayRecords.length;
                const level = activityLevel(count);
                const isToday = rowIndex === rows.length - 1 && columnIndex === row.length - 1;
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
                      <Text style={[styles.fourteenDate, level !== "empty" && styles.dayCellDateActive, level === "multi" && styles.dayCellTextStrong]}>
                        {formatDayNumber(day)}
                      </Text>
                    </View>
                    <Text style={[styles.fourteenWeek, isToday && styles.activeText]}>{isToday ? "今" : weekdays[day.getDay()].replace("周", "")}</Text>
                    {firstHabit ? (
                      <Text style={styles.habitTag} numberOfLines={1}>
                        {shortHabitLabel(firstHabit)}
                      </Text>
                    ) : (
                      <View style={styles.habitPlaceholder} />
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    );
  }

  const daySummaries = days.map((day, index) => {
    const dayRecords = scopedRecordsForDay(day);
    const count = dayRecords.length;
    const hasAttention = dayRecords.some((record) => record.tendency !== "正常");
    const hasIdeal = dayRecords.some((record) => record.bristolType >= 3 && record.bristolType <= 5);
    return {
      count,
      day,
      hasAttention,
      hasIdeal,
      isToday: index === days.length - 1,
    };
  });
  const recordedDays = daySummaries.filter((item) => item.count > 0).length;
  const normalShare = idealShare(rangeRecords);
  const attentionDays = daySummaries.filter((item) => item.hasAttention).length;
  const dateRange = days.length ? `${formatDay(days[0])} - ${formatDay(days[days.length - 1])}` : "";

  return (
    <View style={styles.rhythmPanel}>
      <View style={styles.rhythmHeader}>
        <Text style={styles.frequencyLegendText}>近30天节律</Text>
        <Text style={styles.rhythmDateRange}>{dateRange}</Text>
      </View>
      <View style={styles.rhythmStrip}>
        {daySummaries.map((item, index) => {
          const height = item.count <= 0 ? 18 : item.count === 1 ? 34 : 48;
          const showLabel = index === 0 || index === 9 || index === 19 || item.isToday;
          return (
            <View key={item.day.toISOString()} style={styles.rhythmDay}>
              <View
                style={[
                  styles.rhythmBar,
                  { height },
                  item.count <= 0 && styles.rhythmBarEmpty,
                  item.count > 0 && item.hasIdeal && styles.rhythmBarNormal,
                  item.hasAttention && styles.rhythmBarAttention,
                  item.isToday && styles.rhythmBarToday,
                ]}
              />
              <Text style={[styles.rhythmDayLabel, item.isToday && styles.activeText]}>{showLabel ? formatDayNumber(item.day) : ""}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.rhythmStatsRow}>
        <View style={styles.rhythmStat}>
          <Text style={styles.rhythmStatValue}>{recordedDays}天</Text>
          <Text style={styles.rhythmStatLabel}>有记录</Text>
        </View>
        <View style={styles.rhythmStat}>
          <Text style={styles.rhythmStatValue}>{normalShare}%</Text>
          <Text style={styles.rhythmStatLabel}>正常占比</Text>
        </View>
        <View style={styles.rhythmStat}>
          <Text style={[styles.rhythmStatValue, attentionDays > 0 && styles.rhythmStatWarn]}>{attentionDays}天</Text>
          <Text style={styles.rhythmStatLabel}>需留意</Text>
        </View>
      </View>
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
    overflow: "hidden",
    padding: 2,
    position: "relative",
  },
  segmentIndicator: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    bottom: 2,
    left: 2,
    position: "absolute",
    top: 2,
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: radii.md,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 10,
    zIndex: 1,
  },
  segmentButtonActive: {
  },
  segmentText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
    textAlign: "center",
  },
  segmentTextActive: {
    color: colors.surfacePure,
    fontWeight: "900",
    textAlign: "center",
  },
  rangeContent: {
    gap: spacing.lg,
  },
  weekReportCard: {
    backgroundColor: colors.surface,
    borderColor: "rgba(137,181,154,0.18)",
    gap: spacing.lg,
    overflow: "hidden",
  },
  weekReportHeader: {
    flexDirection: "row",
    minHeight: 88,
  },
  reportCopy: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  weekMascot: {
    height: 92,
    marginRight: -6,
    marginTop: -8,
    resizeMode: "contain",
    width: 92,
  },
  weekStatusBody: {
    alignItems: "stretch",
    flexDirection: "row",
    gap: spacing.md,
  },
  weekCountBadge: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderColor: "rgba(137,181,154,0.42)",
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    minHeight: 110,
    width: 96,
  },
  weekCountValue: {
    color: colors.primaryDark,
    fontSize: 36,
    fontWeight: "900",
    lineHeight: 40,
  },
  weekCountLabel: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 4,
  },
  weekSignals: {
    flex: 1,
    gap: spacing.sm,
    justifyContent: "center",
  },
  weekSignalRow: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 32,
    paddingHorizontal: spacing.md,
  },
  weekSignalLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  weekSignalValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "900",
  },
  emptyReportStrip: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 18,
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  emptyReportText: {
    color: colors.primaryDark,
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
  },
  fortnightReportCard: {
    backgroundColor: colors.surface,
    borderColor: "rgba(137,181,154,0.2)",
    gap: spacing.md,
    overflow: "hidden",
  },
  fortnightHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  compareMark: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  comparePanel: {
    alignItems: "stretch",
    flexDirection: "row",
    gap: spacing.sm,
  },
  compareColumn: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    justifyContent: "center",
    minHeight: 88,
    paddingHorizontal: spacing.xs,
  },
  compareColumnActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  compareLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800",
  },
  compareValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 6,
  },
  compareMeta: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
  },
  compareBridge: {
    alignItems: "center",
    justifyContent: "center",
    width: 66,
  },
  compareDelta: {
    fontSize: 20,
    fontWeight: "900",
  },
  compareDeltaPositive: {
    color: colors.primaryDark,
  },
  compareDeltaCalm: {
    color: colors.warning,
  },
  compareBridgeText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "800",
    marginTop: 4,
  },
  compareFoot: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  compareFootText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
    textAlign: "center",
  },
  monthReportCard: {
    backgroundColor: colors.surface,
    borderColor: "rgba(137,181,154,0.2)",
    gap: spacing.md,
    overflow: "hidden",
  },
  monthTop: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 96,
  },
  monthScoreRing: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
    borderRadius: 38,
    borderWidth: 2,
    height: 76,
    justifyContent: "center",
    width: 76,
  },
  monthScoreValue: {
    color: colors.primaryDark,
    fontSize: 26,
    fontWeight: "900",
    lineHeight: 30,
  },
  monthScoreLabel: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: "900",
  },
  monthCopy: {
    flex: 1,
  },
  monthText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  monthMascot: {
    height: 70,
    marginRight: -12,
    resizeMode: "contain",
    width: 70,
  },
  monthBadgeRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  monthBadge: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    minHeight: 56,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  monthBadgeValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  monthBadgeLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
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
  },
  cardHint: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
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
  rhythmPanel: {
    gap: spacing.lg,
  },
  rhythmHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rhythmDateRange: {
    color: colors.subtle,
    fontSize: 12,
    fontWeight: "800",
  },
  rhythmStrip: {
    alignItems: "flex-end",
    backgroundColor: colors.surfaceSoft,
    borderRadius: 20,
    flexDirection: "row",
    gap: 3,
    minHeight: 104,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.md,
  },
  rhythmDay: {
    alignItems: "center",
    flex: 1,
    gap: 6,
    justifyContent: "flex-end",
    minWidth: 0,
  },
  rhythmBar: {
    borderColor: "transparent",
    borderRadius: 8,
    borderWidth: 1.5,
    width: "100%",
  },
  rhythmBarEmpty: {
    backgroundColor: colors.surfacePure,
  },
  rhythmBarNormal: {
    backgroundColor: colors.primaryMuted,
  },
  rhythmBarAttention: {
    backgroundColor: colors.yellowMuted,
    borderColor: "rgba(217,130,43,0.28)",
  },
  rhythmBarToday: {
    borderColor: colors.primary,
  },
  rhythmDayLabel: {
    color: colors.subtle,
    fontSize: 10,
    fontWeight: "900",
    height: 14,
  },
  rhythmStatsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  rhythmStat: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    minHeight: 58,
    justifyContent: "center",
  },
  rhythmStatValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  rhythmStatWarn: {
    color: colors.warning,
  },
  rhythmStatLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "800",
    marginTop: 4,
  },
  fourteenGrid: {
    gap: spacing.md,
  },
  fourteenRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  fourteenNode: {
    alignItems: "center",
    flex: 1,
    minWidth: 0,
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
  dayCellDateActive: {
    color: colors.text,
  },
  dayCellTextStrong: {
    color: colors.surfacePure,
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
