import type { PropsWithChildren } from "react";
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Easing, Modal, PanResponder, StyleSheet, View, type GestureResponderEvent, type PanResponderGestureState, type StyleProp, type ViewStyle } from "react-native";
import { ModalBackdrop } from "./ModalBackdrop";
import { useSheetDepthStore } from "../store/sheetDepthStore";

type BottomSheetModalProps = PropsWithChildren<{
  dimOpacity?: number;
  dismissThreshold?: number;
  intensity?: number;
  onClose?: () => void;
  sheetStyle?: StyleProp<ViewStyle>;
  visible: boolean;
}>;

const noop = () => {};
const closeTransition = { duration: 260, easing: Easing.bezier(0.32, 0.72, 0, 1), useNativeDriver: true };
const openTransition = { damping: 18, mass: 0.9, stiffness: 210, useNativeDriver: true };

export function BottomSheetModal({ children, dimOpacity = 0.22, dismissThreshold = 150, intensity = 18, onClose, sheetStyle, visible }: BottomSheetModalProps) {
  const [mounted, setMounted] = useState(visible);
  const [dragging, setDragging] = useState(false);
  const setSheetDepth = useSheetDepthStore((state) => state.setDepth);
  const canDismiss = Boolean(onClose);
  const screenHeight = Dimensions.get("window").height;
  const dismissDistance = Math.max(dismissThreshold, 220);
  const progress = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const dragYValue = useRef(0);
  const progressValue = useRef(0);

  const syncDepth = (sheetProgress: number, panY = dragYValue.current) => {
    const dragRatio = Math.min(1, Math.max(0, panY / dismissDistance));
    setSheetDepth(sheetProgress * (1 - dragRatio));
  };

  const progressListener = useRef<string | null>(null);
  const dragListener = useRef<string | null>(null);

  useEffect(() => {
    progressListener.current = progress.addListener(({ value }) => {
      progressValue.current = value;
      syncDepth(value);
    });
    dragListener.current = dragY.addListener(({ value }) => {
      dragYValue.current = Math.max(0, value);
      syncDepth(progressValue.current, dragYValue.current);
    });

    return () => {
      if (progressListener.current) {
        progress.removeListener(progressListener.current);
      }
      if (dragListener.current) {
        dragY.removeListener(dragListener.current);
      }
      setSheetDepth(0);
    };
  }, [dragY, progress, setSheetDepth]);

  const closeWithAnimation = (notify = true) => {
    if (!canDismiss) {
      snapBack();
      return;
    }
    setDragging(false);
    Animated.parallel([
      Animated.timing(progress, {
        ...closeTransition,
        toValue: 0,
      }),
      Animated.timing(dragY, {
        ...closeTransition,
        toValue: screenHeight,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        dragYValue.current = 0;
        dragY.setValue(0);
        setMounted(false);
        setSheetDepth(0);
        if (notify) {
          onClose?.();
        }
      }
    });
  };

  const snapBack = () => {
    setDragging(false);
    Animated.spring(dragY, {
      damping: 18,
      mass: 0.85,
      stiffness: 220,
      toValue: 0,
      useNativeDriver: true,
    }).start(() => {
      dragYValue.current = 0;
      syncDepth(1, 0);
    });
  };

  const handleMove = (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
    if (!canDismiss) {
      return;
    }
    const nextY = Math.max(0, gesture.dy);
    dragYValue.current = nextY;
    dragY.setValue(nextY);
    syncDepth(1, nextY);
  };

  const handleRelease = (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
    if (!canDismiss) {
      snapBack();
      return;
    }
    if (gesture.dy > dismissThreshold || gesture.vy > 1.1) {
      closeWithAnimation(true);
      return;
    }
    snapBack();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 4 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderGrant: () => {
        setDragging(true);
        progress.stopAnimation();
        dragY.stopAnimation();
      },
      onPanResponderMove: handleMove,
      onPanResponderRelease: handleRelease,
      onPanResponderTerminate: handleRelease,
    }),
  ).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.setValue(0);
      dragYValue.current = 0;
      dragY.setValue(0);
      Animated.spring(progress, {
        ...openTransition,
        toValue: 1,
      }).start(() => syncDepth(1, 0));
      return;
    }

    if (!mounted) {
      return;
    }

    Animated.timing(progress, {
      ...closeTransition,
      toValue: 0,
    }).start(({ finished }) => {
      if (finished) {
        setMounted(false);
        setSheetDepth(0);
      }
    });
  }, [dragY, mounted, progress, setSheetDepth, visible]);

  if (!mounted) {
    return null;
  }

  const entranceTranslateY = progress.interpolate({ inputRange: [0, 1], outputRange: [screenHeight, 0] });
  const translateY = Animated.add(entranceTranslateY, dragY);
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] });
  const dragOpacity = dragY.interpolate({ inputRange: [0, dismissDistance], outputRange: [1, 0], extrapolate: "clamp" });
  const backdropOpacity = Animated.multiply(progress, dragOpacity);

  return (
    <Modal animationType="none" onRequestClose={onClose ?? noop} transparent visible={mounted}>
      <Animated.View pointerEvents="box-none" style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <ModalBackdrop dimOpacity={dimOpacity} intensity={intensity} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.sheet, sheetStyle, dragging && styles.draggingSheet, { opacity: progress, transform: [{ translateY }, { scale }] }]}>
        <View {...(canDismiss ? panResponder.panHandlers : {})} style={styles.handleHitArea}>
          <View style={styles.handle} />
        </View>
        {children}
      </Animated.View>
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
  draggingSheet: {
    shadowOpacity: 0.18,
  },
  handleHitArea: {
    alignItems: "center",
    height: 34,
    justifyContent: "center",
  },
  handle: {
    backgroundColor: "rgba(60,60,67,0.18)",
    borderRadius: 999,
    height: 5,
    width: 48,
  },
});
