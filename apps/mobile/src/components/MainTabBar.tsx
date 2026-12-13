import { type Href, router } from "expo-router";
import { ChartPie, Home, UserRound } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, type ColorValue } from "react-native";
import { colors } from "../theme";

const mainSpringEasing = Easing.bezier(0.2, 0.9, 0.3, 1.12);
const mainRoutes = [
  { key: "index", path: "/" as const, title: "今日", Icon: Home },
  { key: "trends", path: "/trends" as const, title: "趋势", Icon: ChartPie },
  { key: "profile", path: "/profile" as const, title: "我的", Icon: UserRound },
];

type MainTabBarProps = {
  activePath: "/" | "/trends" | "/profile";
};

const getMainIndex = (activePath: MainTabBarProps["activePath"]) => {
  const matchedIndex = mainRoutes.findIndex((route) => route.path === activePath);
  return matchedIndex >= 0 ? matchedIndex : 0;
};

export function MainTabBar({ activePath }: MainTabBarProps) {
  const activeIndex = getMainIndex(activePath);
  const indicatorProgress = useRef(new Animated.Value(activeIndex)).current;
  const navPressScales = useRef(mainRoutes.map(() => new Animated.Value(1))).current;

  useEffect(() => {
    Animated.timing(indicatorProgress, {
      duration: 360,
      easing: mainSpringEasing,
      toValue: activeIndex,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, indicatorProgress]);

  const indicatorTranslateX = indicatorProgress.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, 82, 164],
  });

  const springNavScale = (index: number, toValue: number) => {
    Animated.spring(navPressScales[index], {
      damping: 9,
      mass: 0.55,
      stiffness: 260,
      toValue,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={styles.tabShell}>
      <Animated.View style={[styles.navIndicator, { transform: [{ translateX: indicatorTranslateX }] }]} />
      {mainRoutes.map((route, index) => {
        const focused = index === activeIndex;
        const color = focused ? colors.text : colors.navInactive;
        const Icon = route.Icon;

        return (
          <Pressable
            accessibilityRole="button"
            key={route.key}
            onPress={() => {
              if (route.path !== activePath) {
                router.replace(route.path as Href);
              }
            }}
            onPressIn={() => springNavScale(index, 1.15)}
            onPressOut={() => springNavScale(index, 1)}
            style={styles.navItem}
          >
            <Animated.View style={[styles.navItemMotion, { transform: [{ scale: navPressScales[index] }] }]}>
              <Icon color={color as ColorValue} size={22} strokeWidth={focused ? 2.5 : 2} />
              <Text style={[styles.navText, focused && styles.navTextActive]}>{route.title}</Text>
            </Animated.View>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tabShell: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.88)",
    borderColor: "rgba(255,255,255,0.55)",
    borderRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    bottom: 30,
    flexDirection: "row",
    height: 66,
    left: "50%",
    marginLeft: -130,
    padding: 8,
    position: "absolute",
    shadowColor: colors.shadow,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    width: 260,
    zIndex: 20,
  },
  navIndicator: {
    backgroundColor: colors.background,
    borderRadius: 22,
    bottom: 8,
    left: 8,
    position: "absolute",
    top: 8,
    width: 78,
    zIndex: 0,
  },
  navItem: {
    alignItems: "center",
    borderRadius: 20,
    flex: 1,
    justifyContent: "center",
    zIndex: 1,
  },
  navItemMotion: {
    alignItems: "center",
    gap: 4,
    justifyContent: "center",
    paddingVertical: 10,
    width: "100%",
  },
  navText: {
    color: colors.navInactive,
    fontSize: 10,
    fontWeight: "600",
  },
  navTextActive: {
    color: colors.text,
  },
});
