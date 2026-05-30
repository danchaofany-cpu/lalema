import { type Href, router, Stack, usePathname } from "expo-router";
import { ChartPie, Home, UserRound } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View, type ColorValue } from "react-native";
import { ProcessingOverlay } from "../src/components/ProcessingOverlay";
import { consumePendingMainHref, peekPendingMainHref } from "../src/hooks/useAndroidBackHref";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors } from "../src/theme";
import HomeScreen from "./index";
import ProfileScreen from "./profile";
import TrendsScreen from "./trends";

const mainSpringEasing = Easing.bezier(0.2, 0.9, 0.3, 1.12);
const mainRoutes = [
  { key: "index", path: "/" as const, title: "今日", Icon: Home, Screen: HomeScreen },
  { key: "trends", path: "/trends" as const, title: "趋势", Icon: ChartPie, Screen: TrendsScreen },
  { key: "profile", path: "/profile" as const, title: "我的", Icon: UserRound, Screen: ProfileScreen },
];

const hiddenStackRoutes = [
  "knowledge",
  "record",
  "history",
  "records/[id]",
  "export",
  "privacy",
  "ai-info",
  "about",
  "reminder-info",
  "support",
];

const getMainIndex = (pathname: string) => {
  const matchedIndex = mainRoutes.findIndex((route) => route.path === pathname);
  return matchedIndex >= 0 ? matchedIndex : 0;
};

const isMainPath = (pathname: string) => mainRoutes.some((route) => route.path === pathname);

function AppShell() {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const pendingMainHref = peekPendingMainHref();
  const activeIndex = getMainIndex(typeof pendingMainHref === "string" ? pendingMainHref : pathname);
  const mainProgress = useRef(new Animated.Value(activeIndex)).current;
  const navPressScales = useRef(mainRoutes.map(() => new Animated.Value(1))).current;
  const sliderWidth = width * mainRoutes.length;

  useEffect(() => {
    const pendingHref = consumePendingMainHref();
    if (typeof pendingHref === "string" && pendingHref !== pathname) {
      requestAnimationFrame(() => router.replace(pendingHref));
    }
  }, [pathname]);

  useEffect(() => {
    Animated.timing(mainProgress, {
      duration: 520,
      easing: mainSpringEasing,
      toValue: activeIndex,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, mainProgress]);

  const mainTranslateX = mainProgress.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, -width, -width * 2],
  });
  const indicatorTranslateX = mainProgress.interpolate({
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
    <View style={styles.mainViewport}>
      <Animated.View style={[styles.mainSlider, { transform: [{ translateX: mainTranslateX }], width: sliderWidth }]}>
        {mainRoutes.map((route) => {
          const Screen = route.Screen;
          return (
            <View key={route.key} style={[styles.mainView, { width }]}>
              <Screen />
            </View>
          );
        })}
      </Animated.View>

      <View style={styles.tabShell}>
        <Animated.View style={[styles.navIndicator, { transform: [{ translateX: indicatorTranslateX }] }]} />
        {mainRoutes.map((route, index) => {
          const focused = index === activeIndex;
          const color = focused ? colors.text : colors.navInactive;
          const Icon = route.Icon;

          return (
            <Pressable
              accessibilityRole="button"
              key={route.key}
              onPress={() => router.replace(route.path as Href)}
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
      </View>
    </View>
  );
}

function RouteStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="trends" />
      <Stack.Screen name="profile" />
      {hiddenStackRoutes.map((route) => (
        <Stack.Screen key={route} name={route} />
      ))}
    </Stack>
  );
}

export default function Layout() {
  const pathname = usePathname();
  const hydrate = useRecordsStore((state) => state.hydrate);
  const isHydrated = useRecordsStore((state) => state.isHydrated);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (!isHydrated) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>正在加载本地记录...</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {isMainPath(pathname) ? <AppShell /> : <RouteStack />}
      <ProcessingOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    alignItems: "center",
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
  },
  loadingText: {
    color: colors.muted,
  },
  mainViewport: {
    backgroundColor: colors.background,
    flex: 1,
    overflow: "hidden",
  },
  mainSlider: {
    flexDirection: "row",
    height: "100%",
  },
  mainView: {
    height: "100%",
    overflow: "hidden",
  },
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
