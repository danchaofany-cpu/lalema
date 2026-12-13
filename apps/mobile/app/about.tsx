import { UserRound } from "lucide-react-native";
import { InfoPage } from "../src/components/InfoPage";
import { appDisplayVersion } from "../src/config/appVersion";

export default function AboutScreen() {
  return (
    <InfoPage
      title="关于拉了吗"
      subtitle="轻量记录身体信号"
      Icon={UserRound}
      backHref="/knowledge"
      items={[
        {
          title: "产品定位",
          body: "拉了吗是一款轻量排便记录 App，帮助你低压力记录每一次身体信号，并回看最近有没有变化。",
        },
        {
          title: "适合怎么用",
          body: "每天顺手记一下时间、Bristol 类型、颜色、状态和可能相关的生活习惯。记录越连续，趋势越容易看懂。",
        },
        {
          title: "当前版本",
          body: "当前版本优先做好本地记录、趋势观察、数据导出和隐私说明。登录、云同步和系统提醒会在后续版本逐步完善。",
        },
        {
          title: "重要说明",
          body: "本产品不做疾病诊断。它更像一个温和的观察工具，帮助你发现变化，并在需要时更清楚地描述自己的情况。",
        },
      ]}
      footer={`版本 ${appDisplayVersion}。感谢你认真记录自己的身体变化。`}
    />
  );
}
