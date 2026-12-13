import { type Href, router } from "expo-router";
import { useCallback, useEffect } from "react";
import { BackHandler, Platform } from "react-native";

export const returnToMainHref = (href: Href) => {
  router.replace(href);
};

export const useAndroidBackAction = (onBack: () => void) => {
  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });

    return () => subscription.remove();
  }, [onBack]);
};

export const useAndroidBackHref = (href: Href) => {
  const goBack = useCallback(() => returnToMainHref(href), [href]);
  useAndroidBackAction(goBack);
};
