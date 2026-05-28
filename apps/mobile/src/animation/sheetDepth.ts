import { Animated } from "react-native";

export const sheetDepth = new Animated.Value(0);

export const setSheetDepth = (value: number) => {
  sheetDepth.setValue(Math.min(1, Math.max(0, value)));
};
