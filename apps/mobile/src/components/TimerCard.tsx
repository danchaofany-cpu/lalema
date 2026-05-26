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

export function TimerCard({ onRunningChange, onFinish }: TimerCardProps) {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const rippleOne = useRef(new Animated.Value(0)).current;
  const rippleTwo = useRef(new Animated.Value(0)).current;
  const rippleThree = useRef(new Animated.Value(0)).current;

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
  const backgroundColor = progress.interpolate({ inputRange: [0, 1], outputRange: [colors.surface, colors.timerZen] });
  const displaySize = progress.interpolate({ inputRange: [0, 1], outputRange: [20, 56] });
  const hint = seconds >= 300 ? "腿可能要麻了哦，准备结束吧" : seconds >= 180 ? "不要太用力，顺其自然" : running ? "深呼吸，慢慢来..." : "带薪如厕，顺便做个记录";
  const warning = seconds >= 300;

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
    <Animated.View style={[styles.card, { backgroundColor, minHeight: height }, running && styles.runningCard]}>
      <View pointerEvents="none" style={[styles.rippleWrap, running && styles.rippleVisible]}>
        {rippleStyles.map((style, index) => (
          <Animated.View key={index} style={[styles.ripple, warning && styles.warningRipple, style]} />
        ))}
      </View>

      <Animated.View style={[styles.content, running && styles.runningContent]}>
        <View style={[styles.left, running && styles.runningLeft]}>
          {!running ? (
            <View style={styles.iconWrap}>
              <Clock3 color={colors.muted} size={20} strokeWidth={2.1} />
            </View>
          ) : null}
          <View style={[styles.timerCopy, running && styles.timerCopyRunning]}>
            <Animated.Text style={[styles.display, running && styles.displayRunning, warning && styles.warningText, { fontSize: displaySize }]}>{formatTimer(seconds)}</Animated.Text>
            <Text style={[styles.hint, running && styles.hintRunning]}>{hint}</Text>
          </View>
        </View>

        <Pressable onPress={toggle} style={[styles.button, running ? styles.stopButton : styles.startButton]}>
          <Text style={[styles.buttonText, running ? styles.stopButtonText : styles.startButtonText]}>{running ? "结束记录" : "开始"}</Text>
        </Pressable>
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
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
  },
  displayRunning: {
    color: colors.timerZenText,
    lineHeight: 64,
    minWidth: 190,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { height: 4, width: 0 },
    textShadowRadius: 16,
  },
  warningText: {
    color: colors.warning,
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
    overflow: "hidden",
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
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
    backgroundColor: colors.timerZenAccent,
    paddingHorizontal: 32,
    paddingVertical: 12,
    shadowColor: colors.timerZenAccent,
    shadowOpacity: 0.3,
    shadowRadius: 16,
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
    height: 120,
    left: "50%",
    marginLeft: -60,
    opacity: 0,
    position: "absolute",
    top: "18%",
    width: 120,
    zIndex: 1,
  },
  rippleVisible: {
    opacity: 1,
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
  warningRipple: {
    backgroundColor: colors.warning,
  },
});
