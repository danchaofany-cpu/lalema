import type { PropsWithChildren } from "react";
import { Animated, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { sheetDepth } from "../animation/sheetDepth";
import { colors } from "../theme";

type ModalDepthContentProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function ModalDepthContent({ children, style }: ModalDepthContentProps) {
  return (
    <Animated.View
      style={[
        styles.mainContent,
        style,
        {
          borderRadius: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [0, 28] }),
          transform: [
            { scale: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] }) },
            { translateY: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
          ],
        },
      ]}
    >
      {children}
      <Animated.View pointerEvents="none" style={[styles.depthDimmer, { opacity: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [0, 0.1] }) }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mainContent: {
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  depthDimmer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
  },
});
