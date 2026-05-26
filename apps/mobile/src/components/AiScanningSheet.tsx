import { useEffect, useRef } from "react";
import { Animated, Easing, Modal, StyleSheet, Text, View } from "react-native";
import { ModalBackdrop } from "./ModalBackdrop";
import { colors, radii, spacing } from "../theme";

type AiScanningSheetProps = {
  visible: boolean;
};

export function AiScanningSheet({ visible }: AiScanningSheetProps) {
  const scan = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      scan.stopAnimation();
      scan.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, {
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(scan, {
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [scan, visible]);

  const translateY = scan.interpolate({ inputRange: [0, 1], outputRange: [0, 177] });

  return (
    <Modal animationType="fade" transparent visible={visible}>
      <View style={styles.overlay}>
        <ModalBackdrop dimOpacity={0.24} intensity={20} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>AI 分析中...</Text>
          <View style={styles.scanner}>
            <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]} />
            <Text style={styles.scannerText}>正在提取图像特征，请稍候</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: "88%",
    padding: spacing.xl,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: "#D1D1D6",
    borderRadius: 2,
    height: 4,
    marginBottom: spacing.xl,
    width: 40,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  scanner: {
    alignItems: "center",
    backgroundColor: "#000000",
    borderRadius: radii.md,
    height: 180,
    justifyContent: "center",
    overflow: "hidden",
  },
  scanLine: {
    backgroundColor: colors.primary,
    height: 3,
    left: 0,
    position: "absolute",
    right: 0,
    shadowColor: colors.primary,
    shadowOpacity: 0.9,
    shadowRadius: 15,
    top: 0,
  },
  scannerText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
  },
});
