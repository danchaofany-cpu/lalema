import { Glasses } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, spacing } from "../theme";

type PrivatePhotoRevealProps = {
  privacyText?: string;
  style?: StyleProp<ViewStyle>;
  uri: string;
};

const columns = 12;
const rows = 8;
type PercentString = `${number}%`;

type Tile = {
  backgroundColor: string;
  delay: number;
  left: PercentString;
  top: PercentString;
  width: PercentString;
  height: PercentString;
};

export function PrivatePhotoReveal({ privacyText = "长按查看真实图片", style, uri }: PrivatePhotoRevealProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const [frameHeight, setFrameHeight] = useState(220);
  const tiles = useMemo(() => createTiles(uri), [uri]);

  useEffect(() => {
    progress.setValue(0);
  }, [progress, uri]);

  const reveal = () => {
    progress.stopAnimation();
    progress.setValue(0);
    Animated.timing(progress, {
      duration: 620,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const hide = () => {
    progress.stopAnimation();
    Animated.timing(progress, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const clearImageOpacity = progress.interpolate({ inputRange: [0, 0.28, 1], outputRange: [0, 0.2, 1] });
  const privacyOpacity = progress.interpolate({ inputRange: [0, 0.18, 0.72, 1], outputRange: [1, 0.86, 0.14, 0] });
  const dimOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const scanOpacity = progress.interpolate({ inputRange: [0, 0.1, 0.84, 1], outputRange: [0, 0.95, 0.7, 0] });
  const scanTranslateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, frameHeight] });

  return (
    <Pressable
      accessibilityLabel={privacyText}
      accessibilityRole="button"
      delayLongPress={180}
      onLayout={(event) => setFrameHeight(Math.max(120, event.nativeEvent.layout.height))}
      onLongPress={reveal}
      onPressOut={hide}
      style={[styles.wrap, style]}
    >
      <Image blurRadius={18} source={{ uri }} style={styles.image} />
      <Animated.Image source={{ uri }} style={[styles.clearImage, { opacity: clearImageOpacity }]} />

      <Animated.View pointerEvents="none" style={[styles.dimLayer, { opacity: dimOpacity }]} />
      <View pointerEvents="none" style={styles.tileLayer}>
        {tiles.map((tile, index) => {
          const tileOpacity = progress.interpolate({
            inputRange: [0, tile.delay, Math.min(tile.delay + 0.24, 0.92), 1],
            outputRange: [0.52, 0.86, 0.08, 0],
            extrapolate: "clamp",
          });
          const tileScale = progress.interpolate({
            inputRange: [0, tile.delay, 1],
            outputRange: [1.05, 1.22, 0.72],
            extrapolate: "clamp",
          });

          return (
            <Animated.View
              key={`${tile.left}-${tile.top}-${index}`}
              style={[
                styles.tile,
                {
                  backgroundColor: tile.backgroundColor,
                  height: tile.height,
                  left: tile.left,
                  opacity: tileOpacity,
                  top: tile.top,
                  transform: [{ scale: tileScale }],
                  width: tile.width,
                },
              ]}
            />
          );
        })}
      </View>
      <Animated.View pointerEvents="none" style={[styles.scanLine, { opacity: scanOpacity, transform: [{ translateY: scanTranslateY }] }]} />
      <Animated.View pointerEvents="none" style={[styles.privacyOverlay, { opacity: privacyOpacity }]}>
        <View style={styles.privacyIcon}>
          <Glasses color={colors.surfacePure} size={28} strokeWidth={2.4} />
        </View>
        <Text style={styles.privacyText}>{privacyText}</Text>
      </Animated.View>
    </Pressable>
  );
}

const createTiles = (seed: string): Tile[] => {
  const palette = ["rgba(245,246,243,0.82)", "rgba(137,181,154,0.78)", "rgba(42,59,50,0.5)", "rgba(232,195,150,0.7)", "rgba(255,255,255,0.64)"];
  const seedValue = seed.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
  return Array.from({ length: columns * rows }).map((_, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const jitter = ((seedValue + index * 17) % 9) / 100;
    const centerBias = Math.abs(col - columns / 2) / columns + Math.abs(row - rows / 2) / rows;
    const delay = Math.min(0.62, centerBias * 0.44 + jitter);

    return {
      backgroundColor: palette[(seedValue + index) % palette.length],
      delay,
      height: `${100 / rows + 0.9}%` as PercentString,
      left: `${(col * 100) / columns}%` as PercentString,
      top: `${(row * 100) / rows}%` as PercentString,
      width: `${100 / columns + 0.9}%` as PercentString,
    };
  });
};

const styles = StyleSheet.create({
  clearImage: {
    ...StyleSheet.absoluteFillObject,
    height: "100%",
    width: "100%",
  },
  dimLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,20,24,0.4)",
  },
  image: {
    height: "100%",
    width: "100%",
  },
  privacyIcon: {
    alignItems: "center",
    backgroundColor: "rgba(28,38,47,0.72)",
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  privacyOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    gap: spacing.sm,
    justifyContent: "center",
  },
  privacyText: {
    color: colors.surfacePure,
    fontSize: 12,
    fontWeight: "800",
  },
  scanLine: {
    backgroundColor: "rgba(137,181,154,0.96)",
    height: 3,
    left: 14,
    position: "absolute",
    right: 14,
    shadowColor: colors.primary,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    top: 0,
  },
  tile: {
    position: "absolute",
  },
  tileLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  wrap: {
    overflow: "hidden",
    position: "relative",
  },
});
