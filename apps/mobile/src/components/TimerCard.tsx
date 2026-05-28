import { Clock3 } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../theme";

type TimerCardProps = {
  onRunningChange?: (running: boolean) => void;
  onFinish?: (durationSeconds: number) => void;
};

const formatTimer = (seconds: number) => {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
};

const calmHints = ["深呼吸，慢慢来", "放松肩膀", "顺着感觉来", "不用着急", "轻轻呼气"];
const longSessionHints = ["不要太用力", "顺其自然", "可以准备结束", "起身前慢一点"];
const warningHints = ["时间有点久了", "准备结束吧", "慢慢站起来", "留意腿部感觉"];
const TIMER_TONE = {
  caution: 2,
  calm: 1,
  stopped: 0,
  warning: 3,
} as const;

const timerToneStyles = {
  [TIMER_TONE.stopped]: {
    background: colors.surface,
    button: colors.text,
    hint: colors.muted,
    hintBackground: "transparent",
    ripple: colors.primary,
    text: colors.text,
  },
  [TIMER_TONE.calm]: {
    background: colors.timerZen,
    button: colors.timerZenAccent,
    hint: colors.timerZenAccent,
    hintBackground: "rgba(0,0,0,0.2)",
    ripple: colors.primary,
    text: colors.timerZenText,
  },
  [TIMER_TONE.caution]: {
    background: "#364334",
    button: "#EAC58F",
    hint: "#F0D1A5",
    hintBackground: "rgba(46,33,16,0.24)",
    ripple: "#BFA66F",
    text: "#FFF3DE",
  },
  [TIMER_TONE.warning]: {
    background: "#4A3A2D",
    button: "#EDB36D",
    hint: "#F3B979",
    hintBackground: "rgba(58,30,12,0.28)",
    ripple: colors.warning,
    text: "#FFE0B7",
  },
};

const getTimerHint = (seconds: number, running: boolean) => {
  if (!running) {
    return "带薪如厕，顺便做个记录";
  }

  const index = Math.floor(seconds / 10);
  if (seconds >= 300) {
    return warningHints[index % warningHints.length];
  }
  if (seconds >= 180) {
    return longSessionHints[index % longSessionHints.length];
  }
  return calmHints[index % calmHints.length];
};

const getTimerTone = (seconds: number, running: boolean) => {
  if (!running) {
    return TIMER_TONE.stopped;
  }
  if (seconds >= 300) {
    return TIMER_TONE.warning;
  }
  if (seconds >= 180) {
    return TIMER_TONE.caution;
  }
  return TIMER_TONE.calm;
};

export function TimerCard({ onRunningChange, onFinish }: TimerCardProps) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const rippleOne = useRef(new Animated.Value(0)).current;
  const rippleTwo = useRef(new Animated.Value(0)).current;
  const rippleThree = useRef(new Animated.Value(0)).current;
  const hint = getTimerHint(seconds, running);
  const tone = getTimerTone(seconds, running);
  const toneStyle = timerToneStyles[tone];

  useEffect(() => {
    if (!running) {
      return;
    }

    const timer = setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    Animated.timing(progress, {
      duration: 520,
      easing: Easing.out(Easing.cubic),
      toValue: running ? 1 : 0,
      useNativeDriver: false,
    }).start();
    onRunningChange?.(running);
  }, [onRunningChange, progress, running]);

  useEffect(() => {
    if (!running) {
      rippleOne.stopAnimation();
      rippleTwo.stopAnimation();
      rippleThree.stopAnimation();
      rippleOne.setValue(0);
      rippleTwo.setValue(0);
      rippleThree.setValue(0);
      return;
    }

    const loop = (value: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            duration: 4000,
            easing: Easing.out(Easing.cubic),
            toValue: 1,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            duration: 0,
            toValue: 0,
            useNativeDriver: true,
          }),
        ]),
      );

    const animations = [loop(rippleOne, 0), loop(rippleTwo, 1300), loop(rippleThree, 2600)];
    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [rippleOne, rippleThree, rippleTwo, running]);

  const finish = () => {
    const duration = seconds;
    setRunning(false);
    setSeconds(0);
    setTimeout(() => onFinish?.(duration), 400);
  };

  const toggle = () => {
    if (running) {
      finish();
      return;
    }
    setRunning(true);
  };

  const height = progress.interpolate({ inputRange: [0, 1], outputRange: [76, 242] });

  const rippleStyles = useMemo(
    () =>
      [rippleOne, rippleTwo, rippleThree].map((value) => ({
        opacity: value.interpolate({
          inputRange: [0, 0.12, 0.72, 1],
          outputRange: [0, 0.22, 0.08, 0],
        }),
        transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.65, 3.5] }) }],
      })),
    [rippleOne, rippleThree, rippleTwo],
  );

  return (
    <Animated.View style={[styles.card, { backgroundColor: toneStyle.background, minHeight: height }, running && styles.runningCard]}>
      <View pointerEvents="none" style={[styles.rippleWrap, running && styles.rippleVisible]}>
        <View style={styles.rippleCenter}>
          {rippleStyles.map((style, index) => (
            <Animated.View key={index} style={[styles.ripple, style, { backgroundColor: toneStyle.ripple }]} />
          ))}
        </View>
      </View>

      <Animated.View style={[styles.content, running && styles.runningContent]}>
        <View style={[styles.left, running && styles.runningLeft]}>
          {!running ? (
            <View style={styles.iconWrap}>
              <Clock3 color={colors.muted} size={20} strokeWidth={2.1} />
            </View>
          ) : null}
          <View style={[styles.timerCopy, running && styles.timerCopyRunning]}>
            <Text style={[styles.display, running && styles.displayRunning, { color: toneStyle.text }]}>{formatTimer(seconds)}</Text>
            <Text style={[styles.hint, running && styles.hintRunning, running && { backgroundColor: toneStyle.hintBackground, color: toneStyle.hint }]}>{hint}</Text>
          </View>
        </View>

        <View style={[styles.buttonWrap, running && { backgroundColor: toneStyle.button }]}>
          <Pressable onPress={toggle} style={[styles.button, running ? styles.stopButton : styles.startButton]}>
            <Text style={[styles.buttonText, running ? styles.stopButtonText : styles.startButtonText]}>{running ? "结束记录" : "开始"}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderColor: "transparent",
    borderRadius: radii.card,
    borderWidth: 2,
    justifyContent: "center",
    marginBottom: spacing.xl,
    overflow: "hidden",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowColor: "#000000",
    shadowOpacity: 0.02,
    shadowRadius: 20,
  },
  runningCard: {
    shadowColor: colors.timerZen,
    shadowOpacity: 0.3,
    shadowRadius: 30,
  },
  content: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 2,
  },
  runningContent: {
    flexDirection: "column",
    gap: 30,
    justifyContent: "center",
  },
  left: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  runningLeft: {
    flexDirection: "column",
    gap: spacing.lg,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: radii.sm,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  timerCopy: {
    gap: spacing.xs,
  },
  timerCopyRunning: {
    alignItems: "center",
  },
  display: {
    color: colors.text,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
  },
  displayRunning: {
    color: colors.timerZenText,
    fontSize: 56,
    lineHeight: 64,
    minWidth: 190,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { height: 4, width: 0 },
    textShadowRadius: 16,
  },
  hint: {
    color: colors.muted,
    fontSize: 11,
  },
  hintRunning: {
    backgroundColor: "rgba(0,0,0,0.2)",
    borderColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.timerZenAccent,
    fontSize: 13,
    minWidth: 132,
    overflow: "hidden",
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    textAlign: "center",
  },
  buttonWrap: {
    borderRadius: radii.pill,
  },
  button: {
    alignItems: "center",
    borderRadius: radii.pill,
    justifyContent: "center",
    minWidth: 96,
  },
  startButton: {
    backgroundColor: colors.text,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  stopButton: {
    backgroundColor: "transparent",
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  startButtonText: {
    color: colors.surfacePure,
  },
  stopButtonText: {
    color: "#4A3A25",
    fontSize: 15,
  },
  rippleWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0,
    zIndex: 1,
  },
  rippleVisible: {
    opacity: 1,
  },
  rippleCenter: {
    height: 120,
    position: "relative",
    width: 120,
  },
  ripple: {
    backgroundColor: colors.primary,
    borderRadius: 60,
    height: 120,
    left: 0,
    position: "absolute",
    top: 0,
    width: 120,
  },
});
