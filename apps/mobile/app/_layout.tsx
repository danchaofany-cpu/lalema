import { Tabs } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors } from "../src/theme";

const tabIcon = (label: string) => {
  return ({ color, size }: { color: string; size: number }) => (
    <Text style={{ color, fontSize: Math.max(12, size * 0.72), fontWeight: "700" }}>{label}</Text>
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
        tabBarStyle: {
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "首页", tabBarIcon: tabIcon("H") }} />
      <Tabs.Screen name="record" options={{ title: "记录", tabBarIcon: tabIcon("+") }} />
      <Tabs.Screen name="trends" options={{ title: "趋势", tabBarIcon: tabIcon("T") }} />
      <Tabs.Screen name="history" options={{ title: "历史", tabBarIcon: tabIcon("R") }} />
      <Tabs.Screen name="profile" options={{ title: "我的", tabBarIcon: tabIcon("M") }} />
      <Tabs.Screen name="records/[id]" options={{ href: null }} />
    </Tabs>
  );
}
