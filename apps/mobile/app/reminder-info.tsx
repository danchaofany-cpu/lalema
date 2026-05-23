import { Bell } from "lucide-react-native";
import { InfoPage } from "../src/components/InfoPage";

export default function ReminderInfoScreen() {
  return (
    <InfoPage
      title="变化提醒～"
      subtitle="温和提示，不制造焦虑"
      Icon={Bell}
      items={[
        {
          title: "提醒原则",
          body: "变化提醒只用于提示你回看最近记录，不会给出诊断，也不会用吓人的语言判断身体情况。",
        },
        {
          title: "可能提醒的情况",
          body: "后续会关注连续几天偏干、偏稀、长时间未记录、颜色连续明显变化等情况，并提示你留意最近作息和饮食。",
        },
        {
          title: "记录少时不提醒",
          body: "记录少于一定数量时，系统不会强行判断趋势。先连续记录几天，比过早分析更可靠。",
        },
        {
          title: "当前版本说明",
          body: "当前开关先用于记录你的提醒偏好。系统级通知会在规则和权限流程完善后接入。",
        },
      ]}
      footer="如果你持续感到不适，或变化让你担心，请及时咨询专业人士。"
    />
  );
}
