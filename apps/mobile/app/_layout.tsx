import { Tabs } from "expo-router";
import { ChartPie, Home, UserRound } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, Text, View, type ColorValue } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii } from "../src/theme";

const tabIcon =
  (Icon: typeof Home) =>
  ({ color, focused }: { color: string; focused: boolean }) => (
    <View style={styles.iconWrap}>
      <View style={[styles.activeLine, focused && styles.activeLineVisible]} />
      <View style={styles.iconLayer}>
        <Icon color={color as ColorValue} size={22} strokeWidth={focused ? 2.45 : 2.1} />
      </View>
    </View>
  );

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
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.navInactive,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "今日", tabBarIcon: tabIcon(Home) }} />
      <Tabs.Screen name="trends" options={{ title: "趋势", tabBarIcon: tabIcon(ChartPie) }} />
      <Tabs.Screen name="profile" options={{ title: "我的", tabBarIcon: tabIcon(UserRound) }} />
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
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
  },
  loadingText: {
    color: colors.muted,
  },
  tabBar: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderColor: "rgba(255,255,255,0.55)",
    borderRadius: 30,
    borderTopColor: "rgba(255,255,255,0.55)",
    borderWidth: StyleSheet.hairlineWidth,
    height: 66,
    left: 64,
    paddingBottom: 6,
    paddingHorizontal: 8,
    paddingTop: 7,
    position: "absolute",
    right: 64,
    shadowColor: colors.shadow,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
  },
  tabItem: {
    borderRadius: 22,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0,
    marginTop: 0,
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: 22,
    height: 34,
    justifyContent: "center",
    position: "relative",
    width: 58,
  },
  iconLayer: {
    zIndex: 2,
  },
  activeLine: {
    backgroundColor: colors.background,
    borderRadius: radii.pill,
    bottom: 0,
    height: 30,
    opacity: 0,
    position: "absolute",
    width: 58,
    zIndex: 1,
  },
  activeLineVisible: {
    opacity: 1,
  },
});
