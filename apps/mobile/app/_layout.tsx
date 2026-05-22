import { Tabs } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors } from "../src/theme";

const tabIcon = (label: string) => {
  return ({ color, size }: { color: string; size: number }) => (
    <Text style={{ color, fontSize: Math.max(17, size * 0.82), fontWeight: "800" }}>{label}</Text>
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
      <View style={{ alignItems: "center", backgroundColor: colors.background, flex: 1, justifyContent: "center" }}>
        <Text style={{ color: colors.muted }}>正在加载本地记录...</Text>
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
      <Tabs.Screen name="index" options={{ title: "首页", tabBarIcon: tabIcon("⌂") }} />
      <Tabs.Screen name="trends" options={{ title: "趋势", tabBarIcon: tabIcon("◔") }} />
      <Tabs.Screen name="knowledge" options={{ title: "知识", tabBarIcon: tabIcon("▥") }} />
      <Tabs.Screen name="profile" options={{ title: "我的", tabBarIcon: tabIcon("●") }} />
      <Tabs.Screen name="record" options={{ href: null }} />
      <Tabs.Screen name="history" options={{ href: null }} />
      <Tabs.Screen name="records/[id]" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: "#EEE9E1",
    height: 78,
    paddingBottom: 14,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
});
