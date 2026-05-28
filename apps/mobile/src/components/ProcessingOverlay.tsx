import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useProcessingOverlayStore } from "../store/processingOverlayStore";
import { colors, spacing } from "../theme";

export function ProcessingOverlay() {
  const message = useProcessingOverlayStore((state) => state.message);
  const title = useProcessingOverlayStore((state) => state.title);
  const visible = useProcessingOverlayStore((state) => state.visible);

  if (!visible) {
    return null;
  }

  return (
    <View onStartShouldSetResponder={() => true} pointerEvents="auto" style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <PhotoScanAnimation active={visible} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

function PhotoScanAnimation({ active }: { active: boolean }) {
  const scan = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      scan.stopAnimation();
      pulse.stopAnimation();
      scan.setValue(0);
      pulse.setValue(0);
      return;
    }

    const scanAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, {
          duration: 1350,
          easing: Easing.inOut(Easing.cubic),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(scan, {
          duration: 1350,
          easing: Easing.inOut(Easing.cubic),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    const pulseAnimation = Animated.loop(
      Animated.timing(pulse, {
        duration: 1600,
        easing: Easing.inOut(Easing.cubic),
        toValue: 1,
        useNativeDriver: true,
      }),
    );
    scanAnimation.start();
    pulseAnimation.start();
    return () => {
      scanAnimation.stop();
      pulseAnimation.stop();
    };
  }, [active, pulse, scan]);

  const scanY = scan.interpolate({ inputRange: [0, 1], outputRange: [10, 84] });
  const scanOpacity = scan.interpolate({ inputRange: [0, 0.12, 0.88, 1], outputRange: [0.35, 1, 1, 0.35] });
  const dotOneOpacity = pulse.interpolate({ inputRange: [0, 0.18, 0.42, 1], outputRange: [0.25, 1, 0.45, 0.25] });
  const dotTwoOpacity = pulse.interpolate({ inputRange: [0, 0.28, 0.54, 1], outputRange: [0.35, 0.45, 1, 0.35] });
  const dotThreeOpacity = pulse.interpolate({ inputRange: [0, 0.42, 0.72, 1], outputRange: [0.35, 0.35, 1, 0.35] });

  return (
    <View style={styles.scanWrap}>
      <View style={styles.photoFrame}>
        <View style={styles.photoTopBar}>
          <View style={styles.photoDot} />
          <View style={[styles.photoDot, styles.photoDotMuted]} />
        </View>
        <View style={styles.photoBody}>
          <View style={styles.photoCircle} />
          <View style={styles.photoLineGroup}>
            <View style={styles.photoLine} />
            <View style={[styles.photoLine, styles.photoLineShort]} />
          </View>
        </View>
        <Animated.View style={[styles.scanLine, { opacity: scanOpacity, transform: [{ translateY: scanY }] }]}>
          <View style={styles.scanLineCore} />
        </Animated.View>
      </View>
      <View style={styles.scanDots}>
        <Animated.View style={[styles.scanDot, { opacity: dotOneOpacity }]} />
        <Animated.View style={[styles.scanDot, { opacity: dotTwoOpacity }]} />
        <Animated.View style={[styles.scanDot, { opacity: dotThreeOpacity }]} />
      </View>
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
    paddingBottom: 32,
    paddingHorizontal: 28,
    paddingTop: 30,
    shadowColor: colors.shadow,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    width: "100%",
  },
  iconWrap: {
    alignItems: "center",
    height: 154,
    justifyContent: "center",
    marginBottom: spacing.lg,
    position: "relative",
    width: 220,
  },
  scanWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  photoFrame: {
    backgroundColor: "#F7FBF8",
    borderColor: "#DDEDE4",
    borderRadius: 24,
    borderWidth: 1,
    height: 116,
    overflow: "hidden",
    position: "relative",
    shadowColor: colors.primary,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    width: 168,
  },
  photoTopBar: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    height: 30,
    paddingHorizontal: 16,
  },
  photoDot: {
    backgroundColor: colors.primary,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  photoDotMuted: {
    backgroundColor: "#C9DED2",
  },
  photoBody: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  photoCircle: {
    backgroundColor: colors.primaryMuted,
    borderColor: "#C9DED2",
    borderRadius: 24,
    borderWidth: 1,
    height: 48,
    width: 48,
  },
  photoLineGroup: {
    gap: 9,
  },
  photoLine: {
    backgroundColor: "#D2E4D8",
    borderRadius: 999,
    height: 10,
    width: 66,
  },
  photoLineShort: {
    width: 46,
  },
  scanLine: {
    left: 12,
    position: "absolute",
    right: 12,
    top: 0,
  },
  scanLineCore: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 3,
    shadowColor: colors.primary,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
  },
  scanDots: {
    flexDirection: "row",
    gap: 8,
    marginTop: spacing.md,
  },
  scanDot: {
    backgroundColor: colors.primary,
    borderRadius: 4,
    height: 8,
    width: 8,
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
