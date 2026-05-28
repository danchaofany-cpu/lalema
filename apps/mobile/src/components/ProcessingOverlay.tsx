import LottieView from "lottie-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useProcessingOverlayStore } from "../store/processingOverlayStore";
import { colors, spacing } from "../theme";

const loadingAnimation = require("../../assets/loading/pacman-loading.json");

export function ProcessingOverlay() {
  const message = useProcessingOverlayStore((state) => state.message);
  const title = useProcessingOverlayStore((state) => state.title);
  const visible = useProcessingOverlayStore((state) => state.visible);
  const pulse = useRef(new Animated.Value(0)).current;
  const [lottieFailed, setLottieFailed] = useState(false);

  useEffect(() => {
    if (!visible) {
      pulse.stopAnimation();
      pulse.setValue(0);
      setLottieFailed(false);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          duration: 760,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          duration: 760,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse, visible]);

  if (!visible) {
    return null;
  }

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.42, 0.9] });

  return (
    <View onStartShouldSetResponder={() => true} pointerEvents="auto" style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Animated.View style={[styles.pulse, { opacity, transform: [{ scale }] }]} />
          <PacmanFallback active={visible} />
          {!lottieFailed ? (
            <LottieView
              autoPlay
              loop
              onAnimationFailure={() => setLottieFailed(true)}
              source={loadingAnimation}
              style={styles.lottie}
            />
          ) : null}
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

function PacmanFallback({ active }: { active: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      progress.stopAnimation();
      progress.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(progress, {
        duration: 720,
        toValue: 1,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [active, progress]);

  const mouthScale = progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.2, 1, 0.2] });
  const dotOneX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const dotTwoX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const dotThreeX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const dotOneOpacity = progress.interpolate({ inputRange: [0, 0.72, 1], outputRange: [1, 1, 0] });
  const dotTwoOpacity = progress.interpolate({ inputRange: [0, 0.44, 0.78, 1], outputRange: [0.2, 1, 1, 0] });
  const dotThreeOpacity = progress.interpolate({ inputRange: [0, 0.2, 0.58, 1], outputRange: [0, 1, 1, 0.25] });

  return (
    <View style={styles.fallbackPacman}>
      <View style={styles.fallbackBody}>
        <Animated.View style={[styles.fallbackMouth, { transform: [{ scaleY: mouthScale }] }]} />
      </View>
      <Animated.View style={[styles.fallbackDot, styles.fallbackDotOne, { opacity: dotOneOpacity, transform: [{ translateX: dotOneX }] }]} />
      <Animated.View style={[styles.fallbackDot, styles.fallbackDotTwo, { opacity: dotTwoOpacity, transform: [{ translateX: dotTwoX }] }]} />
      <Animated.View style={[styles.fallbackDot, styles.fallbackDotThree, { opacity: dotThreeOpacity, transform: [{ translateX: dotThreeX }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: "rgba(31,31,31,0.5)",
    elevation: 1000,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    zIndex: 1000,
  },
  card: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 24,
    gap: spacing.sm,
    maxWidth: 320,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    width: "100%",
  },
  iconWrap: {
    alignItems: "center",
    height: 96,
    justifyContent: "center",
    marginBottom: spacing.xs,
    position: "relative",
    width: 96,
  },
  pulse: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primaryMuted,
    borderRadius: 48,
  },
  lottie: {
    height: 88,
    position: "absolute",
    width: 88,
  },
  fallbackPacman: {
    height: 88,
    position: "relative",
    width: 88,
  },
  fallbackBody: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    height: 50,
    left: 8,
    overflow: "hidden",
    position: "absolute",
    top: 19,
    width: 50,
  },
  fallbackMouth: {
    borderBottomColor: "transparent",
    borderBottomWidth: 14,
    borderLeftColor: colors.primaryMuted,
    borderLeftWidth: 24,
    borderTopColor: "transparent",
    borderTopWidth: 14,
    height: 0,
    position: "absolute",
    right: -2,
    top: 11,
    width: 0,
  },
  fallbackDot: {
    backgroundColor: colors.primaryDark,
    borderRadius: 4,
    height: 8,
    position: "absolute",
    width: 8,
  },
  fallbackDotOne: {
    right: 18,
    top: 40,
  },
  fallbackDotTwo: {
    right: 2,
    top: 40,
  },
  fallbackDotThree: {
    right: -14,
    top: 40,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    textAlign: "center",
  },
  message: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
});
