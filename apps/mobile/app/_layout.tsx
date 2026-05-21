import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors } from "../src/theme";

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcon = (name: IconName) => {
  return ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size} color={color} />;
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
      <Tabs.Screen name="index" options={{ title: "首页", tabBarIcon: tabIcon("home-outline") }} />
      <Tabs.Screen name="record" options={{ title: "记录", tabBarIcon: tabIcon("add-circle-outline") }} />
      <Tabs.Screen name="trends" options={{ title: "趋势", tabBarIcon: tabIcon("analytics-outline") }} />
      <Tabs.Screen name="history" options={{ title: "历史", tabBarIcon: tabIcon("calendar-outline") }} />
      <Tabs.Screen name="profile" options={{ title: "我的", tabBarIcon: tabIcon("person-outline") }} />
      <Tabs.Screen name="records/[id]" options={{ href: null }} />
    </Tabs>
  );
}
