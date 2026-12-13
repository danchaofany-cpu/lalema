import { type Href } from "expo-router";
import { ChevronLeft, type LucideIcon } from "lucide-react-native";
import { useCallback, type PropsWithChildren } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { returnToMainHref, useAndroidBackAction } from "../hooks/useAndroidBackHref";
import { colors, radii, spacing } from "../theme";
import { Card } from "./ui";

type SecondaryPageProps = PropsWithChildren<{
  backHref?: Href;
  onBack?: () => void;
  subtitle: string;
  title: string;
}>;

type SecondaryLeadCardProps = {
  body: string;
  Icon: LucideIcon;
  title: string;
};

type SecondaryCardProps = PropsWithChildren<{
  body?: string;
  centered?: boolean;
  style?: ViewStyle;
  title?: string;
}>;

export function SecondaryPage({ backHref = "/profile", children, onBack, subtitle, title }: SecondaryPageProps) {
  const goBack = useCallback(() => {
    if (onBack) {
      onBack();
      return;
    }

    returnToMainHref(backHref);
  }, [backHref, onBack]);
  useAndroidBackAction(goBack);

  return (
    <ScrollView contentContainerStyle={styles.secondaryScreen} style={styles.secondaryScroll} showsVerticalScrollIndicator={false}>
      <View style={styles.secondaryHeaderRow}>
        <Pressable accessibilityLabel="返回上一页" accessibilityRole="button" hitSlop={10} onPress={goBack} style={styles.secondaryBackButton}>
          <ChevronLeft color={colors.text} size={22} strokeWidth={2.4} />
        </Pressable>
        <View style={styles.secondaryHeaderCopy}>
          <Text style={styles.secondaryTitle}>{title}</Text>
          <Text style={styles.secondarySubtitle}>{subtitle}</Text>
        </View>
      </View>
      {children}
    </ScrollView>
  );
}

export function SecondaryLeadCard({ body, Icon, title }: SecondaryLeadCardProps) {
  return (
    <Card style={styles.secondaryLeadCard}>
      <View style={styles.secondaryLeadIcon}>
        <Icon color={colors.primary} size={26} strokeWidth={2.4} />
      </View>
      <View style={styles.secondaryLeadCopy}>
        <Text style={styles.secondaryLeadTitle}>{title}</Text>
        <Text style={styles.secondaryLeadBody}>{body}</Text>
      </View>
    </Card>
  );
}

export function SecondaryCard({ body, centered = false, children, style, title }: SecondaryCardProps) {
  return (
    <Card style={[styles.secondaryCard, centered && styles.secondaryCardCentered, style]}>
      {title ? <Text style={[styles.secondaryCardTitle, centered && styles.secondaryTextCentered]}>{title}</Text> : null}
      {body ? <Text style={[styles.secondaryCardBody, centered && styles.secondaryTextCentered]}>{body}</Text> : null}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  secondaryScroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  secondaryScreen: {
    gap: spacing.lg,
    paddingBottom: 120,
    paddingHorizontal: spacing.lg,
    paddingTop: 50,
  },
  secondaryHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 56,
  },
  secondaryBackButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 19,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  secondaryHeaderCopy: {
    flex: 1,
    marginLeft: spacing.md,
  },
  secondaryTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0,
  },
  secondarySubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  secondaryLeadCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
  },
  secondaryLeadIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  secondaryLeadCopy: {
    flex: 1,
  },
  secondaryLeadTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryLeadBody: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  secondaryCard: {
    gap: spacing.sm,
    padding: spacing.lg,
  },
  secondaryCardCentered: {
    alignItems: "center",
  },
  secondaryCardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryCardBody: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  secondaryTextCentered: {
    textAlign: "center",
  },
});
