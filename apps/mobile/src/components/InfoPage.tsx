import { type Href } from "expo-router";
import { type LucideIcon } from "lucide-react-native";
import { StyleSheet, Text } from "react-native";
import { SecondaryCard, SecondaryLeadCard, SecondaryPage } from "./SecondaryPage";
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
  return (
    <SecondaryPage backHref={backHref} subtitle={subtitle} title={title}>
      <SecondaryLeadCard Icon={Icon} title="轻量观察，不做诊断" body="顺手记录身体信号，方便回看变化和规律。" />

      {items.map((item) => (
        <SecondaryCard key={item.title} title={item.title} body={item.body} />
      ))}

      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </SecondaryPage>
  );
}

const styles = StyleSheet.create({
  footer: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 21,
    paddingHorizontal: spacing.sm,
  },
});
