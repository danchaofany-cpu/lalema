import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Easing, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme";

export type MagicCameraOutcome =
  | { status: "captured"; uri: string }
  | { status: "cancelled" }
  | { message: string; status: "error" };

type MagicCameraOverlayProps = {
  onCapture: () => Promise<MagicCameraOutcome>;
  onClose: () => void;
  onFinish: (outcome: MagicCameraOutcome) => void;
  visible: boolean;
};

const screenHeight = Dimensions.get("window").height + 80;
const wait = (duration: number) => new Promise((resolve) => setTimeout(resolve, duration));

export function MagicCameraOverlay({ onCapture, onClose, onFinish, visible }: MagicCameraOverlayProps) {
  const [mounted, setMounted] = useState(visible);
  const [isCapturing, setIsCapturing] = useState(false);
  const [message, setMessage] = useState("别急，正温柔识别中...");
  const slide = useRef(new Animated.Value(1)).current;
  const snap = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const scan = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(1)).current;
  const controlsOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setIsCapturing(false);
      setMessage("别急，正温柔识别中...");
      slide.setValue(1);
      snap.setValue(0);
      flash.setValue(0);
      scan.setValue(0);
      titleOpacity.setValue(1);
      controlsOpacity.setValue(1);
      Animated.spring(slide, {
        damping: 18,
        mass: 0.9,
        stiffness: 170,
        toValue: 0,
        useNativeDriver: true,
      }).start();
      return;
    }

    if (!mounted) {
      return;
    }

    Animated.timing(slide, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
  }, [flash, mounted, scan, slide, snap, titleOpacity, controlsOpacity, visible]);

  useEffect(() => {
    if (!isCapturing) {
      scan.stopAnimation();
      scan.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, {
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(scan, {
          duration: 0,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isCapturing, scan]);

  if (!mounted) {
    return null;
  }

  const fireShutter = () => {
    if (isCapturing) {
      return;
    }

    setIsCapturing(true);
    setMessage("别急，正温柔识别中...");

    Animated.parallel([
      Animated.sequence([
        Animated.timing(flash, {
          duration: 70,
          easing: Easing.out(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(flash, {
          duration: 260,
          easing: Easing.out(Easing.cubic),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(snap, {
        damping: 14,
        mass: 0.9,
        stiffness: 150,
        toValue: 1,
        useNativeDriver: false,
      }),
      Animated.timing(titleOpacity, {
        duration: 180,
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.timing(controlsOpacity, {
        duration: 180,
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();

    void runCapture();
  };

  const runCapture = async () => {
    await wait(700);
    setMessage("正在打开系统相机...");
    const outcome = await onCapture();

    if (outcome.status === "captured") {
      setMessage("照片已收到，交给 AI 看看");
      await wait(850);
    } else if (outcome.status === "cancelled") {
      setMessage("已取消拍照");
      await wait(600);
    } else {
      setMessage(outcome.message);
      await wait(900);
    }

    onFinish(outcome);
  };

  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [0, screenHeight] });
  const viewfinderWidth = snap.interpolate({ inputRange: [0, 1], outputRange: [280, 240] });
  const viewfinderHeight = snap.interpolate({ inputRange: [0, 1], outputRange: [380, 320] });
  const viewfinderRadius = snap.interpolate({ inputRange: [0, 1], outputRange: [36, 12] });
  const viewfinderBorder = snap.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  const screenHeightValue = snap.interpolate({ inputRange: [0, 1], outputRange: [364, 220] });
  const screenBackground = snap.interpolate({ inputRange: [0, 1], outputRange: ["#1C1C1E", "#AAB3A9"] });
  const trayHeight = snap.interpolate({ inputRange: [0, 1], outputRange: [0, 70] });
  const trayOpacity = snap.interpolate({ inputRange: [0, 0.65, 1], outputRange: [0, 0, 1] });
  const crosshairOpacity = snap.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.55, 0.2, 0] });
  const scanTranslateY = scan.interpolate({ inputRange: [0, 1], outputRange: [0, 217] });
  const scanOpacity = snap.interpolate({ inputRange: [0, 0.8, 1], outputRange: [0, 0, 1] });

  return (
    <Modal animationType="none" onRequestClose={onClose} transparent visible={mounted}>
      <View style={styles.modalFill}>
        <Animated.View style={[styles.cameraRoot, { transform: [{ translateY }] }]}>
          <Animated.View pointerEvents="none" style={[styles.flash, { opacity: flash }]} />

          <View style={styles.topBar}>
            <Pressable disabled={isCapturing} hitSlop={10} onPress={onClose} style={[styles.closeButton, isCapturing && styles.disabledClose]}>
              <X color={colors.text} size={20} strokeWidth={2.2} />
            </Pressable>
            <Animated.Text style={[styles.docTitle, { opacity: titleOpacity }]}>「咔嚓！」深呼吸，顺其自然。</Animated.Text>
            <View style={styles.topSpacer} />
          </View>

          <Animated.View
            style={[
              styles.viewfinder,
              {
                borderRadius: viewfinderRadius,
                borderWidth: viewfinderBorder,
                height: viewfinderHeight,
                transform: [
                  { translateY: snap.interpolate({ inputRange: [0, 1], outputRange: [0, -20] }) },
                  { rotate: snap.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-3deg"] }) },
                ],
                width: viewfinderWidth,
              },
            ]}
          >
            <Animated.View style={[styles.realScreen, { backgroundColor: screenBackground, height: screenHeightValue }]}>
              <Animated.View style={[styles.crosshair, { opacity: crosshairOpacity }]}>
                <View style={styles.crosshairHorizontal} />
                <View style={styles.crosshairVertical} />
              </Animated.View>
              <Animated.View style={[styles.scanLine, { opacity: scanOpacity, transform: [{ translateY: scanTranslateY }] }]} />
            </Animated.View>

            <Animated.View style={[styles.polaroidTray, { height: trayHeight, opacity: trayOpacity }]}>
              <Text style={[styles.polaroidText, message.includes("收到") && styles.polaroidTextDone]}>{message}</Text>
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.controls, { opacity: controlsOpacity }]}>
            <View style={styles.shutterRing}>
              <Pressable accessibilityLabel="拍照" onPress={fireShutter} style={({ pressed }) => [styles.shutterButton, pressed && styles.shutterPressed]} />
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  cameraRoot: {
    alignItems: "center",
    backgroundColor: "#E8E9EC",
    flex: 1,
    height: "100%",
    width: "100%",
  },
  closeButton: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  controls: {
    alignItems: "center",
    bottom: 56,
    left: 0,
    position: "absolute",
    right: 0,
  },
  crosshair: {
    height: 40,
    position: "relative",
    width: 40,
  },
  crosshairHorizontal: {
    backgroundColor: colors.surfacePure,
    height: 2,
    left: 0,
    position: "absolute",
    right: 0,
    top: 19,
  },
  crosshairVertical: {
    backgroundColor: colors.surfacePure,
    bottom: 0,
    left: 19,
    position: "absolute",
    top: 0,
    width: 2,
  },
  disabledClose: {
    opacity: 0.35,
  },
  docTitle: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surfacePure,
    zIndex: 10,
  },
  modalFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#E8E9EC",
  },
  polaroidText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  polaroidTextDone: {
    color: colors.primaryDark,
  },
  polaroidTray: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    width: "100%",
  },
  realScreen: {
    alignItems: "center",
    borderRadius: 6,
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  scanLine: {
    backgroundColor: colors.primary,
    height: 3,
    left: 0,
    position: "absolute",
    right: 0,
    shadowColor: colors.primary,
    shadowOpacity: 0.9,
    shadowRadius: 16,
    top: 0,
  },
  shutterButton: {
    backgroundColor: "#FF4B4B",
    borderRadius: 30,
    height: 60,
    shadowColor: "#000000",
    shadowOffset: { height: -2, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    width: 60,
  },
  shutterPressed: {
    transform: [{ scale: 0.9 }],
  },
  shutterRing: {
    alignItems: "center",
    borderColor: colors.text,
    borderRadius: 40,
    borderWidth: 4,
    height: 80,
    justifyContent: "center",
    width: 80,
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    paddingBottom: 20,
    paddingHorizontal: spacing.xl,
    paddingTop: 50,
    width: "100%",
  },
  topSpacer: {
    height: 40,
    width: 40,
  },
  viewfinder: {
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    borderColor: "#111111",
    justifyContent: "flex-start",
    marginTop: 40,
    overflow: "hidden",
    padding: 12,
    shadowColor: "#000000",
    shadowOffset: { height: 24, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 44,
  },
});
