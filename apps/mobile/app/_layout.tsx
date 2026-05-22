import { Tabs } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii } from "../src/theme";

type TabName = "today" | "trend" | "mine";

const LineIcon = ({ name, color }: { name: TabName; color: string }) => {
  if (name === "trend") {
    return (
      <View style={styles.iconBox}>
        <View style={[styles.trendBar, { height: 10, backgroundColor: color }]} />
        <View style={[styles.trendBar, { height: 17, backgroundColor: color }]} />
        <View style={[styles.trendBar, { height: 24, backgroundColor: color }]} />
      </View>
    );
  }

  if (name === "mine") {
    return (
      <View style={styles.iconBox}>
        <View style={[styles.userHead, { borderColor: color }]} />
        <View style={[styles.userBody, { borderColor: color }]} />
      </View>
    );
  }

  return (
    <View style={styles.iconBox}>
      <View style={[styles.todayCircle, { borderColor: color }]}>
        <View style={[styles.todayDot, { backgroundColor: color }]} />
      </View>
    </View>
  );
};

const tabIcon = (name: TabName) => {
  return ({ color, focused }: { color: string; focused: boolean }) => (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <LineIcon name={name} color={color} />
    </View>
  );
};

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
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "今日", tabBarIcon: tabIcon("today") }} />
      <Tabs.Screen name="trends" options={{ title: "趋势", tabBarIcon: tabIcon("trend") }} />
      <Tabs.Screen name="profile" options={{ title: "我的", tabBarIcon: tabIcon("mine") }} />
      <Tabs.Screen name="record" options={{ href: null }} />
      <Tabs.Screen name="history" options={{ href: null }} />
      <Tabs.Screen name="records/[id]" options={{ href: null }} />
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
    backgroundColor: colors.surfacePure,
    borderTopColor: colors.border,
    height: 82,
    paddingBottom: 14,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: radii.md,
    height: 32,
    justifyContent: "center",
    width: 46,
  },
  iconWrapActive: {
    backgroundColor: colors.primaryMuted,
  },
  iconBox: {
    alignItems: "center",
    flexDirection: "row",
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  todayCircle: {
    alignItems: "center",
    borderRadius: 9,
    borderWidth: 2,
    height: 18,
    justifyContent: "center",
    width: 18,
  },
  todayDot: {
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  trendBar: {
    borderRadius: 999,
    marginHorizontal: 2,
    width: 4,
  },
  userHead: {
    borderRadius: 5,
    borderWidth: 2,
    height: 10,
    position: "absolute",
    top: 1,
    width: 10,
  },
  userBody: {
    borderRadius: 9,
    borderWidth: 2,
    bottom: 1,
    height: 12,
    position: "absolute",
    width: 18,
  },
});
