import { type Href } from "expo-router";
import { ChevronLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "./ui";
import { returnToMainHref, useAndroidBackHref } from "../hooks/useAndroidBackHref";
import { colors, spacing } from "../theme";

type InfoItem = {
  title: string;
  body: string;
};

type InfoPageProps = {
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  items: InfoItem[];
  footer?: string;
  backHref?: Href;
};

export function InfoPage({ title, subtitle, Icon, items, footer, backHref = "/profile" }: InfoPageProps) {
  useAndroidBackHref(backHref);

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="返回我的" accessibilityRole="button" hitSlop={10} onPress={() => returnToMainHref(backHref)} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={25} strokeWidth={2.5} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>

      <Card style={styles.leadCard}>
        <View style={styles.leadIcon}>
          <Icon color={colors.primary} size={34} strokeWidth={2.4} />
        </View>
        <View style={styles.leadCopy}>
          <Text style={styles.leadTitle}>轻量观察，不做诊断</Text>
          <Text style={styles.leadBody}>拉了吗帮助你顺手记录身体信号，方便回看变化和规律。</Text>
        </View>
      </Card>

      {items.map((item) => (
        <Card key={item.title} style={styles.itemCard}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemBody}>{item.body}</Text>
        </Card>
      ))}

      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    gap: spacing.lg,
    paddingBottom: 120,
    paddingHorizontal: 16,
    paddingTop: 58,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 72,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  headerCopy: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    color: colors.primary,
    fontSize: 33,
    fontWeight: "900",
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  leadCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  leadIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  leadCopy: {
    flex: 1,
  },
  leadTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  leadBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  itemCard: {
    gap: spacing.sm,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  itemBody: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 24,
  },
  footer: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 21,
    paddingHorizontal: spacing.sm,
  },
});
