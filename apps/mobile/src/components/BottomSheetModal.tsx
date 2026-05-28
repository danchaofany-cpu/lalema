import type { PropsWithChildren } from "react";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Modal, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { ModalBackdrop } from "./ModalBackdrop";

type BottomSheetModalProps = PropsWithChildren<{
  dimOpacity?: number;
  intensity?: number;
  onClose?: () => void;
  sheetStyle?: StyleProp<ViewStyle>;
  visible: boolean;
}>;

const noop = () => {};

export function BottomSheetModal({ children, dimOpacity = 0.22, intensity = 18, onClose, sheetStyle, visible }: BottomSheetModalProps) {
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.setValue(0);
      Animated.spring(progress, {
        damping: 18,
        mass: 0.9,
        stiffness: 210,
        toValue: 1,
        useNativeDriver: true,
      }).start();
      return;
    }

    if (!mounted) {
      return;
    }

    Animated.timing(progress, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
      toValue: 0,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
  }, [mounted, progress, visible]);

  if (!mounted) {
    return null;
  }

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [34, 0] });
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] });

  return (
    <Modal animationType="none" onRequestClose={onClose ?? noop} transparent visible={mounted}>
      <Animated.View pointerEvents="box-none" style={[styles.backdrop, { opacity: progress }]}>
        <ModalBackdrop dimOpacity={dimOpacity} intensity={intensity} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.sheet, sheetStyle, { opacity: progress, transform: [{ translateY }, { scale }] }]}>{children}</Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
  },
});
