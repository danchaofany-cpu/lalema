import { Tabs, usePathname } from "expo-router";
import { ChartPie, Home, UserRound } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View, type ColorValue } from "react-native";
import { sheetDepth } from "../src/animation/sheetDepth";
import { ProcessingOverlay } from "../src/components/ProcessingOverlay";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors } from "../src/theme";

const tabs = [
  { key: "index", title: "今日", Icon: Home },
  { key: "trends", title: "趋势", Icon: ChartPie },
  { key: "profile", title: "我的", Icon: UserRound },
];

function PrototypeTabBar({ descriptors, navigation, state }: any) {
  const pathname = usePathname();
  const indicator = useRef(new Animated.Value(0)).current;
  const visibleRoutes = state.routes.filter((route: any) => descriptors[route.key]?.options?.href !== null);
  const activeRoute = state.routes[state.index];
  const activeOptions = descriptors[activeRoute.key]?.options ?? {};
  const activeIndex = Math.max(0, visibleRoutes.findIndex((route: any) => route.key === activeRoute.key));

  useEffect(() => {
    Animated.spring(indicator, {
      damping: 12,
      mass: 0.85,
      stiffness: 170,
      toValue: activeIndex,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, indicator]);

  if (!["/", "/trends", "/profile"].includes(pathname) || activeOptions.href === null) {
    return null;
  }

  return (
    <View style={styles.tabShell}>
      <Animated.View style={[styles.navIndicator, { transform: [{ translateX: indicator.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 82, 164] }) }] }]} />
      {visibleRoutes.map((route: any) => {
        const option = descriptors[route.key]?.options ?? {};
        const config = tabs.find((item) => item.key === route.name);
        if (!config) {
          return null;
        }
        const focused = route.key === activeRoute.key;
        const color = focused ? colors.text : colors.navInactive;
        const Icon = config.Icon;

        return (
          <Pressable
            accessibilityRole="button"
            key={route.key}
            onPress={() => navigation.navigate(route.name)}
            style={({ pressed }) => [styles.navItem, pressed && styles.navPressed]}
          >
            <Icon color={color as ColorValue} size={22} strokeWidth={focused ? 2.5 : 2} />
            <Text style={[styles.navText, focused && styles.navTextActive]}>{option.title ?? config.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Layout() {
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
      <Animated.View
        style={[
          styles.mainContent,
          {
            borderRadius: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [0, 28] }),
            transform: [
              { scale: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] }) },
              { translateY: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
            ],
          },
        ]}
      >
        <Tabs
          tabBar={(props) => <PrototypeTabBar {...props} />}
          screenOptions={{
            headerShown: false,
          }}
        >
          <Tabs.Screen name="index" options={{ title: "今日" }} />
          <Tabs.Screen name="trends" options={{ title: "趋势" }} />
          <Tabs.Screen name="profile" options={{ title: "我的" }} />
          <Tabs.Screen name="knowledge" options={{ href: null }} />
          <Tabs.Screen name="record" options={{ href: null }} />
          <Tabs.Screen name="history" options={{ href: null }} />
          <Tabs.Screen name="records/[id]" options={{ href: null }} />
          <Tabs.Screen name="privacy" options={{ href: null }} />
          <Tabs.Screen name="ai-info" options={{ href: null }} />
          <Tabs.Screen name="about" options={{ href: null }} />
          <Tabs.Screen name="reminder-info" options={{ href: null }} />
          <Tabs.Screen name="support" options={{ href: null }} />
        </Tabs>
        <Animated.View pointerEvents="none" style={[styles.depthDimmer, { opacity: sheetDepth.interpolate({ inputRange: [0, 1], outputRange: [0, 0.1] }) }]} />
      </Animated.View>
      <ProcessingOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  mainContent: {
    backgroundColor: colors.background,
    flex: 1,
    overflow: "hidden",
  },
  depthDimmer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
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
    gap: 4,
    justifyContent: "center",
    paddingVertical: 10,
    zIndex: 1,
  },
  navPressed: {
    transform: [{ scale: 0.92 }],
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
