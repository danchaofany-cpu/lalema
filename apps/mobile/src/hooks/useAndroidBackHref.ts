import { type Href, router } from "expo-router";
import { useEffect } from "react";
import { BackHandler, Platform } from "react-native";

let pendingMainHref: Href | null = null;

export const peekPendingMainHref = () => pendingMainHref;

export const consumePendingMainHref = () => {
  const nextHref = pendingMainHref;
  pendingMainHref = null;
  return nextHref;
};

export const returnToMainHref = (href: Href) => {
  if (Platform.OS === "web" && typeof window !== "undefined" && typeof href === "string") {
    pendingMainHref = null;
    window.location.assign(href);
    return;
  }

  pendingMainHref = href;
  router.replace("/" as Href);
};

export const useAndroidBackHref = (href: Href) => {
  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      returnToMainHref(href);
      return true;
    });

    return () => subscription.remove();
  }, [href]);
};
