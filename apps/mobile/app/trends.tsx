import { buildTrendWindow, type BowelRecord, type BristolType, type DailyCopyResponse, type RecentAdviceResponse, type TrendWindowDays } from "@lalema/shared";
import { CalendarDays, NotebookPen, TrendingUp } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType, type ImageStyle, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { fetchDailyCopy, fetchRecentAdvice } from "../src/api/aiClient";
import { BottomSheetModal } from "../src/components/BottomSheetModal";
import { MainTabBar } from "../src/components/MainTabBar";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const trendsMascot = require("../assets/mascot/trends.png");

const bristolTypes: BristolType[] = [1, 2, 3, 4, 5, 6, 7];
const rangeOptions: TrendWindowDays[] = [7, 14, 30];
const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const warmTrendSubtitle = "陪你看看最近的小信号";
const blandTrendSubtitles = new Set(["趋势", "你的趋势", "你的肠道趋势"]);
const springEasing = Easing.bezier(0.2, 0.9, 0.3, 1.12);
const chartGrowthEasing = Easing.bezier(0.34, 1.56, 0.64, 1);
const metricDuration = 700;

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

const parseMetricValue = (value: string) => {
  const match = value.match(/^([+-]?)(\d+)(.*)$/);
  if (!match) {
    return null;
  }
  const [, sign, digits, suffix] = match;
  const target = Number(`${sign === "-" ? "-" : ""}${digits}`);
  return {
    prefix: sign === "+" ? "+" : "",
    suffix,
    target,
  };
};

const staggeredStyle = (progress: Animated.Value, index: number, step = 0.12, translateY = 15): Animated.WithAnimatedObject<ViewStyle> => {
  const start = Math.min(0.82, index * step);
  if (start <= 0) {
    return {
      opacity: progress,
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [translateY, 0],
          }),
        },
      ],
    };
  }
  return {
    opacity: progress.interpolate({
      inputRange: [0, start, 1],
      outputRange: [0, 0, 1],
    }),
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, start, 1],
          outputRange: [translateY, translateY, 0],
        }),
      },
    ],
  };
};

export default function TrendsScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const [selectedRange, setSelectedRange] = useState<TrendWindowDays>(7);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [dailyCopy, setDailyCopy] = useState<DailyCopyResponse | null>(null);
  const [recentAdvice, setRecentAdvice] = useState<RecentAdviceResponse | null>(null);
  const [isRecentAdviceLoading, setIsRecentAdviceLoading] = useState(false);
  const [segmentWidth, setSegmentWidth] = useState(0);
  const [rangeViewportWidth, setRangeViewportWidth] = useState(0);
  const rangeIndex = rangeOptions.indexOf(selectedRange);
  const rangeProgress = useRef(new Animated.Value(rangeIndex)).current;
  const contentProgress = useRef(new Animated.Value(0)).current;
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
  const insightTitle = isRecentAdviceLoading ? "正在更新建议" : recentAdvice?.title ?? (selectedRange === 30 && hasRecords ? "月度状态小结" : hasRecords ? "近期身体信号" : "记录还不多");
  const insightBody =
    isRecentAdviceLoading ? "便便精灵正在看这段趋势，先展示本地分析。" :
    recentAdvice?.summary ??
    recentAdvice?.advice ??
    (hasRecords
      ? selectedRange === 14
        ? "把排便日期和饮食习惯放在一起看，更容易发现哪几天身体有变化。"
        : selectedRange === 30
          ? "坚持记录后，节律带会逐渐显出规律，适合观察长期作息和饮食影响。"
          : "这周的数据还在积累中，先关注记录频次和常见类型变化。"
      : dailyCopy?.trends.lowDataHint ?? "记录一次后，这里会生成近期状态、频率图和温和建议。");
  const apiTrendSubtitle = dailyCopy?.trends.subtitle?.trim();
  const headerSubtitle = apiTrendSubtitle && !blandTrendSubtitles.has(apiTrendSubtitle) ? apiTrendSubtitle : warmTrendSubtitle;
  const visibleAdviceChips = useMemo(() => {
    const rawChips = recentAdvice?.action_tags ?? recentAdvice?.chips ?? (selectedRange === 14 ? ["多摄入高纤维果蔬", "保持规律作息节奏"] : ["多摄入高纤维果蔬", "保持规律记录节奏"]);
    const duplicateWords = ["记录", "类型", "颜色", "规律", "正常占比", "正常", "光滑", "柔软"];
    const filtered = rawChips.filter((chip) => !duplicateWords.some((word) => chip.includes(word)));
    return (filtered.length >= 2 ? filtered : rawChips).slice(0, 2);
  }, [recentAdvice?.action_tags, recentAdvice?.chips, selectedRange]);

  const recordsForDay = (date: Date) => recordsByDay.get(dateKey(date)) ?? [];
  const segmentButtonWidth = segmentWidth > 0 ? (segmentWidth - 4) / rangeOptions.length : 0;
  const segmentTranslateX = rangeProgress.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, segmentButtonWidth, segmentButtonWidth * 2],
  });
  const rangeViewWidth = Math.max(1, rangeViewportWidth);
  const rangeTranslateX = rangeProgress.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, -rangeViewWidth, -rangeViewWidth * 2],
  });
  useEffect(() => {
    Animated.timing(rangeProgress, {
      duration: 400,
      easing: springEasing,
      toValue: rangeIndex,
      useNativeDriver: true,
    }).start();
    contentProgress.setValue(0);
    Animated.timing(contentProgress, {
      duration: 520,
      easing: springEasing,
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
    setRecentAdvice(null);
    setIsRecentAdviceLoading(true);
    fetchRecentAdvice({ records: adviceRecords, windowDays: selectedRange })
      .then((advice) => {
        if (active) {
          setRecentAdvice(advice);
          setIsRecentAdviceLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setRecentAdvice(null);
          setIsRecentAdviceLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [adviceRecords, selectedRange]);

  return (
    <>
      <View style={styles.root}>
        <View style={styles.fixedHeader}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>趋势</Text>
              <Text style={styles.subtitle}>{headerSubtitle}</Text>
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
        </View>

        <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View onLayout={(event) => setRangeViewportWidth(event.nativeEvent.layout.width)} style={styles.rangeViewport}>
            <Animated.View style={[styles.rangeSlider, { transform: [{ translateX: rangeTranslateX }], width: rangeViewWidth * rangeOptions.length }]}>
              {rangeOptions.map((range) => (
                <View key={range} style={[styles.rangeView, { width: rangeViewWidth }]}>
                  {range === selectedRange ? (
                    <Animated.View style={styles.rangeContent}>
                      <StaggeredView index={0} progress={contentProgress}>
                        {selectedRange === 7 ? (
                          <WeeklyReportCard
                            dryCount={dryCount}
                            hasRecords={hasRecords}
                            overviewText={overviewText}
                            topHabit={topHabit}
                            topTime={topTimeKey ? timeLabel[topTimeKey] : "暂无"}
                            topType={topType}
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
                          />
                        )}
                      </StaggeredView>

                      <StaggeredView index={1} progress={contentProgress}>
                        <Card style={styles.chartCard}>
                          <View style={styles.chartHeader}>
                            <View>
                              <Text style={styles.cardTitle}>{chartTitle}</Text>
                            </View>
                          </View>
                          <FrequencyView days={trendDays} rangeRecords={windowRecords} recordsForDay={recordsForDay} selectedRange={selectedRange} />
                        </Card>
                      </StaggeredView>

                      <StaggeredView index={2} progress={contentProgress}>
                        <Card style={styles.insightCard}>
                          <View style={styles.insightIcon}>
                            <NotebookPen color={colors.primaryDark} size={23} strokeWidth={2.5} />
                          </View>
                          <View style={styles.insightCopy}>
                            <Text ellipsizeMode="tail" numberOfLines={1} style={styles.insightTitle}>{insightTitle}</Text>
                            <Text ellipsizeMode="tail" numberOfLines={2} style={styles.insightText}>{insightBody}</Text>
                            {hasRecords && visibleAdviceChips.length ? <AdviceTags tags={visibleAdviceChips} /> : null}
                          </View>
                        </Card>
                      </StaggeredView>
                    </Animated.View>
                  ) : null}
                </View>
              ))}
            </Animated.View>
          </View>
        </ScrollView>
      </View>
      <MainTabBar activePath="/trends" />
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

function StaggeredView({ children, index, progress }: { children: ReactNode; index: number; progress: Animated.Value }) {
  return <Animated.View style={staggeredStyle(progress, index)}>{children}</Animated.View>;
}

function AnimatedMetricText({
  adjustsFontSizeToFit,
  minimumFontScale,
  numberOfLines,
  style,
  value,
}: {
  adjustsFontSizeToFit?: boolean;
  minimumFontScale?: number;
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  value: string;
}) {
  const metric = useMemo(() => parseMetricValue(value), [value]);
  const [displayValue, setDisplayValue] = useState(0);
  const displayValueRef = useRef(0);

  useEffect(() => {
    if (!metric) {
      displayValueRef.current = 0;
      setDisplayValue(0);
      return;
    }
    const from = displayValueRef.current;
    const to = metric.target;
    const startedAt = Date.now();
    let frame = 0;

    const tick = () => {
      const progress = Math.min(1, (Date.now() - startedAt) / metricDuration);
      const easeOutProgress = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (to - from) * easeOutProgress);
      displayValueRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [metric]);

  const text = metric ? `${displayValue < 0 ? "-" : metric.prefix}${Math.abs(displayValue)}${metric.suffix}` : value;

  return (
    <Text adjustsFontSizeToFit={adjustsFontSizeToFit} minimumFontScale={minimumFontScale} numberOfLines={numberOfLines} style={style}>
      {text}
    </Text>
  );
}

function FloatingImage({ source, style }: { source: ImageSourcePropType; style: StyleProp<ImageStyle> }) {
  const floatProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatProgress, {
          duration: 1750,
          easing: Easing.inOut(Easing.ease),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(floatProgress, {
          duration: 1750,
          easing: Easing.inOut(Easing.ease),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [floatProgress]);

  const translateY = floatProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });

  return <Animated.Image source={source} style={[style, { transform: [{ translateY }] }]} />;
}

function WeeklyReportCard({
  dryCount,
  hasRecords,
  overviewText,
  topHabit,
  topTime,
  topType,
}: {
  dryCount: number;
  hasRecords: boolean;
  overviewText: string;
  topHabit: string | null;
  topTime: string;
  topType: BristolType;
}) {
  return (
    <Card style={styles.weekReportCard}>
      <View style={styles.overviewHeader}>
        <View style={styles.reportCopy}>
          <Text style={styles.cardTitle}>这周的状态</Text>
          <Text style={styles.overviewText}>{overviewText}</Text>
        </View>
        <FloatingImage source={trendsMascot} style={styles.overviewMascot} />
      </View>
      {hasRecords ? (
        <View style={styles.reportDataGrid}>
          <ReportDataItem label="常见形态" value={`${topType}型`} />
          <ReportDataItem label="本周留意" tone={dryCount > 0 ? "warning" : "neutral"} value={dryCount > 0 ? `${dryCount}次偏干` : topHabit ? shortHabitLabel(topHabit) : topTime} />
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
      <View style={styles.overviewHeader}>
        <View style={styles.reportCopy}>
          <Text style={styles.cardTitle}>双周对比</Text>
          <Text style={styles.overviewText}>{overviewText}</Text>
        </View>
        <View style={styles.compareMark}>
          <TrendingUp color={colors.primaryDark} size={24} strokeWidth={2.5} />
        </View>
      </View>
      <View style={styles.reportDataGrid}>
        <ReportDataItem label={`正常 ${comparison.previousIdealShare}%`} value={`${comparison.previousCount}次`} />
        <ReportDataItem label="记录变化" tone={comparison.countDelta >= 0 ? "active" : "warning"} value={hasRecords ? countDeltaText : "--"} />
        <ReportDataItem label={`正常 ${comparison.currentIdealShare}%`} tone="active" value={`${comparison.currentCount}次`} />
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
}: {
  hasRecords: boolean;
  idealShare: number;
  overviewText: string;
  score: number;
  topTime: string;
}) {
  return (
    <Card style={styles.monthReportCard}>
      <View style={styles.monthTop}>
        <View style={styles.monthScoreRing}>
          <AnimatedMetricText style={styles.monthScoreValue} value={hasRecords ? String(score) : "--"} />
          <Text style={styles.monthScoreLabel}>月度分</Text>
        </View>
        <View style={styles.monthCopy}>
          <Text style={styles.cardTitle}>月度健康报告</Text>
          <Text style={styles.monthText}>{overviewText}</Text>
        </View>
        <FloatingImage source={trendsMascot} style={styles.monthMascot} />
      </View>
      <View style={styles.reportDataGrid}>
        <ReportDataItem label="正常占比" tone="active" value={`${idealShare}%`} />
        <ReportDataItem label="常见时段" value={topTime} />
      </View>
    </Card>
  );
}

function ReportDataItem({ label, tone = "neutral", value }: { label: string; tone?: "active" | "neutral" | "warning"; value: string }) {
  return (
    <View style={[styles.reportDataItem, tone === "active" && styles.reportDataItemActive, tone === "warning" && styles.reportDataItemWarning]}>
      <AnimatedMetricText
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        numberOfLines={1}
        style={[styles.reportDataValue, tone === "active" && styles.reportDataValueActive, tone === "warning" && styles.reportDataValueWarning]}
        value={value}
      />
      <Text adjustsFontSizeToFit minimumFontScale={0.82} numberOfLines={1} style={[styles.reportDataLabel, tone === "active" && styles.reportDataLabelActive, tone === "warning" && styles.reportDataLabelWarning]}>
        {label}
      </Text>
    </View>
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
  const chartProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    chartProgress.setValue(0);
    Animated.timing(chartProgress, {
      duration: 700,
      easing: chartGrowthEasing,
      toValue: 1,
      useNativeDriver: false,
    }).start();
  }, [chartProgress, days.length, rangeRecords.length, selectedRange]);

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
              const animatedFillHeight = chartProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, fillHeight],
              });
              return (
              <Animated.View key={day.toISOString()} style={[styles.weekBarGroup, staggeredStyle(chartProgress, index, 0.035, 10)]}>
                <AnimatedMetricText style={[styles.weekBarValue, active && styles.activeText]} value={active ? String(count) : ""} />
                <View style={[styles.weekBarTrack, isToday && styles.weekBarTrackToday]}>
                  {active ? <Animated.View style={[styles.weekBarFill, { height: animatedFillHeight }]} /> : null}
                </View>
                <Text style={[styles.weekDate, isToday && styles.activeText]}>{formatDay(day).split("/")[1]}</Text>
                <Text style={[styles.weekLabel, isToday && styles.activeText]}>{isToday ? "今天" : weekdays[day.getDay()].replace("周", "")}</Text>
              </Animated.View>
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
                  <Animated.View key={day.toISOString()} style={[styles.fourteenNode, staggeredStyle(chartProgress, rowIndex * columns + columnIndex, 0.022, 8)]}>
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
                  </Animated.View>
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
  const attentionDays = daySummaries.filter((item) => item.hasAttention).length;
  const dateRange = days.length ? `${formatDay(days[0])} - ${formatDay(days[days.length - 1])}` : "";

  return (
    <View style={styles.rhythmPanel}>
      <View style={styles.rhythmHeader}>
        <Text style={styles.rhythmDateRange}>{dateRange}</Text>
      </View>
      <View style={styles.rhythmStrip}>
        {daySummaries.map((item, index) => {
          const height = item.count <= 0 ? 18 : item.count === 1 ? 34 : 48;
          const showLabel = index === 0 || index === 9 || index === 19 || item.isToday;
          const animatedHeight = chartProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, height],
          });
          return (
            <Animated.View key={item.day.toISOString()} style={[styles.rhythmDay, staggeredStyle(chartProgress, index, 0.012, 6)]}>
              <Animated.View
                style={[
                  styles.rhythmBar,
                  { height: animatedHeight },
                  item.count <= 0 && styles.rhythmBarEmpty,
                  item.count > 0 && item.hasIdeal && styles.rhythmBarNormal,
                  item.hasAttention && styles.rhythmBarAttention,
                  item.isToday && styles.rhythmBarToday,
                ]}
              />
              <Text style={[styles.rhythmDayLabel, item.isToday && styles.activeText]}>{showLabel ? formatDayNumber(item.day) : ""}</Text>
            </Animated.View>
          );
        })}
      </View>
      <View style={styles.rhythmStatsRow}>
        <View style={styles.rhythmStat}>
          <AnimatedMetricText style={styles.rhythmStatValue} value={`${recordedDays}天`} />
          <Text style={styles.rhythmStatLabel}>有记录</Text>
        </View>
        <View style={styles.rhythmStat}>
          <AnimatedMetricText style={[styles.rhythmStatValue, attentionDays > 0 && styles.rhythmStatWarn]} value={`${attentionDays}天`} />
          <Text style={styles.rhythmStatLabel}>需留意</Text>
        </View>
      </View>
    </View>
  );
}

function AdviceTags({ tags }: { tags: string[] }) {
  return (
    <View style={styles.adviceTags}>
      {tags.map((tag, index) => (
        <View key={`${tag}-${index}`} style={styles.adviceTagItem}>
          <View style={styles.adviceTagDot} />
          <Text ellipsizeMode="tail" numberOfLines={1} style={styles.adviceTagText}>{tag}</Text>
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
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    gap: spacing.lg,
    paddingBottom: 140,
    paddingHorizontal: 20,
    paddingTop: 0,
  },
  fixedHeader: {
    backgroundColor: colors.background,
    gap: spacing.lg,
    paddingBottom: spacing.lg,
    paddingHorizontal: 20,
    paddingTop: 50,
    zIndex: 2,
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
  rangeViewport: {
    overflow: "hidden",
    width: "100%",
  },
  rangeSlider: {
    flexDirection: "row",
  },
  rangeView: {
    overflow: "hidden",
  },
  rangeContent: {
    gap: spacing.lg,
  },
  weekReportCard: {
    backgroundColor: colors.surface,
    borderColor: "rgba(137,181,154,0.18)",
    gap: spacing.md,
    overflow: "hidden",
  },
  overviewHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 78,
  },
  reportCopy: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  overviewMascot: {
    height: 74,
    marginRight: -4,
    marginTop: -10,
    resizeMode: "contain",
    width: 74,
  },
  reportDataGrid: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  reportDataItem: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderColor: "rgba(0,0,0,0.03)",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    minHeight: 68,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  reportDataItemActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: "rgba(137,181,154,0.36)",
  },
  reportDataItemWarning: {
    backgroundColor: colors.yellowMuted,
    borderColor: "rgba(217,130,43,0.2)",
  },
  reportDataValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 22,
    textAlign: "center",
  },
  reportDataValueActive: {
    color: colors.primaryDark,
  },
  reportDataValueWarning: {
    color: colors.warning,
  },
  reportDataLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "800",
    marginTop: 4,
    textAlign: "center",
  },
  reportDataLabelActive: {
    color: colors.primaryDark,
  },
  reportDataLabelWarning: {
    color: colors.warning,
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
  compareMark: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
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
    gap: 6,
  },
  insightTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0,
  },
  insightText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  adviceTags: {
    gap: 4,
    marginTop: 4,
  },
  adviceTagItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  adviceTagDot: {
    backgroundColor: colors.primary,
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  adviceTagText: {
    color: colors.text,
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 18,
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
