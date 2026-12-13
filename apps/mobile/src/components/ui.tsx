import type { PropsWithChildren } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, radii, spacing } from "../theme";

type CardProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export const Card = ({ children, style }: CardProps) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

export const PageHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{title}</Text>
      {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
    </View>
  );
};

export const SectionTitle = ({ title, action }: { title: string; action?: string }) => {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
};

export const Pill = ({ children, tone = "green" }: PropsWithChildren<{ tone?: "green" | "neutral" | "blue" | "warning" }>) => {
  const pillStyle = {
    blue: styles.bluePill,
    green: styles.greenPill,
    neutral: styles.neutralPill,
    warning: styles.warningPill,
  }[tone];
  const textStyle = {
    blue: styles.bluePillText,
    green: styles.greenPillText,
    neutral: styles.neutralPillText,
    warning: styles.warningPillText,
  }[tone];

  return (
    <View style={[styles.pill, pillStyle]}>
      <Text style={[styles.pillText, textStyle]}>{children}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0,
  },
  headerSubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  sectionAction: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700",
  },
  pill: {
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "800",
  },
  greenPill: {
    backgroundColor: colors.primaryMuted,
  },
  greenPillText: {
    color: colors.primaryDark,
  },
  neutralPill: {
    backgroundColor: colors.surfaceSoft,
  },
  neutralPillText: {
    color: colors.muted,
  },
  bluePill: {
    backgroundColor: colors.blueMuted,
  },
  bluePillText: {
    color: colors.blue,
  },
  warningPill: {
    backgroundColor: colors.yellowMuted,
  },
  warningPillText: {
    color: colors.warning,
  },
});
