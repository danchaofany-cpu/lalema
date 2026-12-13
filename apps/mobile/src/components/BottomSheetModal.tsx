import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type GestureResponderEvent,
  type PanResponderGestureState,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { ModalBackdrop } from "./ModalBackdrop";

type BottomSheetModalProps = PropsWithChildren<{
  dimOpacity?: number;
  dismissThreshold?: number;
  intensity?: number;
  onClose?: () => void;
  sheetStyle?: StyleProp<ViewStyle>;
  visible: boolean;
}>;

const noop = () => {};
const useModalNativeDriver = Platform.OS !== "web";
const closeTransition = { duration: 260, easing: Easing.bezier(0.32, 0.72, 0, 1), useNativeDriver: useModalNativeDriver };
const openTransition = { damping: 18, mass: 0.9, stiffness: 210, useNativeDriver: useModalNativeDriver };
const dragZoneHeight = 52;
const dragZoneWidth = 160;
const dragActivationDistance = 6;

type BottomSheetScrollContextValue = {
  setScrollY: (value: number) => void;
};

const BottomSheetScrollContext = createContext<BottomSheetScrollContextValue | null>(null);

export function BottomSheetScrollView({ onScroll, scrollEventThrottle = 16, ...props }: ScrollViewProps) {
  const context = useContext(BottomSheetScrollContext);

  useEffect(() => {
    context?.setScrollY(0);
  }, [context]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    context?.setScrollY(event.nativeEvent.contentOffset.y);
    onScroll?.(event);
  };

  return (
    <ScrollView
      {...props}
      keyboardShouldPersistTaps={props.keyboardShouldPersistTaps ?? "handled"}
      nestedScrollEnabled={props.nestedScrollEnabled ?? true}
      onScroll={handleScroll}
      scrollEventThrottle={scrollEventThrottle}
    />
  );
}

export function BottomSheetModal({ children, dimOpacity = 0.22, dismissThreshold = 150, intensity = 18, onClose, sheetStyle, visible }: BottomSheetModalProps) {
  const [mounted, setMounted] = useState(visible);
  const [dragging, setDragging] = useState(false);
  const canDismiss = Boolean(onClose);
  const { height: screenHeight } = useWindowDimensions();
  const dismissDistance = Math.max(dismissThreshold, 220);
  const progress = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const canDismissRef = useRef(canDismiss);
  const dismissThresholdRef = useRef(dismissThreshold);
  const onCloseRef = useRef(onClose);
  const screenHeightRef = useRef(screenHeight);
  const scrollYRef = useRef(0);

  const scrollContextValue = useMemo<BottomSheetScrollContextValue>(
    () => ({
      setScrollY: (value) => {
        scrollYRef.current = value;
      },
    }),
    [],
  );

  canDismissRef.current = canDismiss;
  dismissThresholdRef.current = dismissThreshold;
  onCloseRef.current = onClose;
  screenHeightRef.current = screenHeight;

  const snapBack = () => {
    setDragging(false);
    Animated.spring(dragY, {
      damping: 18,
      mass: 0.85,
      stiffness: 220,
      toValue: 0,
      useNativeDriver: useModalNativeDriver,
    }).start();
  };

  const closeFromGesture = () => {
    if (!canDismissRef.current) {
      snapBack();
      return;
    }

    if (Platform.OS === "web") {
      setDragging(false);
      progress.setValue(0);
      dragY.setValue(0);
      setMounted(false);
      onCloseRef.current?.();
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
        toValue: screenHeightRef.current,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        dragY.setValue(0);
        setMounted(false);
        onCloseRef.current?.();
      }
    });
  };

  const handleMove = (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
    if (!canDismissRef.current) {
      return;
    }

    dragY.setValue(Math.max(0, gesture.dy));
  };

  const handleRelease = (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
    if (!canDismissRef.current) {
      snapBack();
      return;
    }

    if (gesture.dy > dismissThresholdRef.current || gesture.vy > 1.1) {
      closeFromGesture();
      return;
    }

    snapBack();
  };

  const shouldStartSheetDrag = (_event: unknown, gesture: PanResponderGestureState) => {
    const isVerticalDrag = Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.2;

    return canDismissRef.current && gesture.dy > dragActivationDistance && isVerticalDrag;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => canDismissRef.current,
      onMoveShouldSetPanResponder: shouldStartSheetDrag,
      onPanResponderGrant: () => {
        setDragging(true);
        progress.stopAnimation();
        dragY.stopAnimation();
      },
      onPanResponderMove: handleMove,
      onPanResponderRelease: handleRelease,
      onPanResponderTerminate: snapBack,
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.setValue(0);
      dragY.setValue(0);
      scrollYRef.current = 0;
      setDragging(false);
      if (Platform.OS === "web") {
        progress.setValue(1);
        return;
      }
      Animated.spring(progress, {
        ...openTransition,
        toValue: 1,
      }).start();
      return;
    }

    if (!mounted) {
      return;
    }

    if (Platform.OS === "web") {
      progress.setValue(0);
      dragY.setValue(0);
      setMounted(false);
      return;
    }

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
        dragY.setValue(0);
        setMounted(false);
      }
    });
  }, [dragY, mounted, progress, screenHeight, visible]);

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
      <Animated.View
        style={[styles.sheet, sheetStyle, dragging && styles.draggingSheet, { opacity: progress, transform: [{ translateY }, { scale }] }]}
      >
        {canDismiss ? <View {...panResponder.panHandlers} style={styles.dragZone} /> : null}
        <BottomSheetScrollContext.Provider value={scrollContextValue}>{children}</BottomSheetScrollContext.Provider>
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
  dragZone: {
    height: dragZoneHeight,
    left: "50%",
    marginLeft: -dragZoneWidth / 2,
    position: "absolute",
    top: 0,
    width: dragZoneWidth,
    zIndex: 20,
  },
  draggingSheet: {
    shadowOpacity: 0.18,
  },
});
