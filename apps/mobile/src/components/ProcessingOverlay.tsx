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
  const [lottieFailed, setLottieFailed] = useState(false);

  useEffect(() => {
    if (visible) {
      setLottieFailed(false);
    }
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <View onStartShouldSetResponder={() => true} pointerEvents="auto" style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          {lottieFailed ? (
            <PacmanFallback active={visible} />
          ) : (
            <LottieView
              autoPlay
              loop
              onAnimationFailure={() => setLottieFailed(true)}
              source={loadingAnimation}
              style={styles.lottie}
            />
          )}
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
    maxWidth: 330,
    paddingBottom: 28,
    paddingHorizontal: 28,
    paddingTop: 24,
    shadowColor: colors.shadow,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    width: "100%",
  },
  iconWrap: {
    alignItems: "center",
    height: 156,
    justifyContent: "center",
    marginBottom: spacing.md,
    position: "relative",
    width: 300,
  },
  lottie: {
    height: 300,
    position: "absolute",
    width: 300,
  },
  fallbackPacman: {
    height: 112,
    position: "relative",
    width: 132,
  },
  fallbackBody: {
    backgroundColor: colors.primary,
    borderRadius: 31,
    height: 62,
    left: 8,
    overflow: "hidden",
    position: "absolute",
    top: 25,
    width: 62,
  },
  fallbackMouth: {
    borderBottomColor: "transparent",
    borderBottomWidth: 17,
    borderLeftColor: colors.primaryMuted,
    borderLeftWidth: 30,
    borderTopColor: "transparent",
    borderTopWidth: 17,
    height: 0,
    position: "absolute",
    right: -2,
    top: 14,
    width: 0,
  },
  fallbackDot: {
    backgroundColor: colors.primaryDark,
    borderRadius: 5,
    height: 10,
    position: "absolute",
    width: 10,
  },
  fallbackDotOne: {
    right: 36,
    top: 51,
  },
  fallbackDotTwo: {
    right: 16,
    top: 51,
  },
  fallbackDotThree: {
    right: -4,
    top: 51,
  },
  title: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
    marginTop: 2,
    textAlign: "center",
  },
  message: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: "center",
  },
});
