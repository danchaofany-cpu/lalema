import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { ProcessingOverlay } from "../src/components/ProcessingOverlay";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors } from "../src/theme";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const stackRoutes = [
  "index",
  "trends",
  "profile",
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

function RouteStack() {
  return (
    <Stack screenOptions={{ animation: "none", headerShown: false }}>
      {stackRoutes.map((route) => (
        <Stack.Screen key={route} name={route} />
      ))}
    </Stack>
  );
}

function LaunchScreen() {
  return (
    <View style={styles.launchScreen}>
      <Image resizeMode="contain" source={require("../assets/adaptive-icon.png")} style={styles.launchIcon} />
      <Text style={styles.launchTitle}>拉了吗</Text>
      <Text style={styles.launchSubtitle}>轻松记录身体信号</Text>
    </View>
  );
}

export default function Layout() {
  const hydrate = useRecordsStore((state) => state.hydrate);
  const isHydrated = useRecordsStore((state) => state.isHydrated);
  const [minimumLaunchElapsed, setMinimumLaunchElapsed] = useState(false);
  const [nativeSplashHidden, setNativeSplashHidden] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const timer = setTimeout(() => setMinimumLaunchElapsed(true), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    SplashScreen.hideAsync()
      .catch(() => undefined)
      .finally(() => setNativeSplashHidden(true));
  }, []);

  if (!nativeSplashHidden || !isHydrated || !minimumLaunchElapsed) {
    return <LaunchScreen />;
  }

  return (
    <View style={styles.root}>
      <RouteStack />
      <ProcessingOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  launchIcon: {
    borderRadius: 34,
    height: 136,
    width: 136,
  },
  launchScreen: {
    alignItems: "center",
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
  },
  launchSubtitle: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 12,
  },
  launchTitle: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "800",
    marginTop: 20,
  },
});
