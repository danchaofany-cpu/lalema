import { LockKeyhole } from "lucide-react-native";
import { InfoPage } from "../src/components/InfoPage";

export default function PrivacyScreen() {
  return (
    <InfoPage
      title="隐私说明～"
      subtitle="你的记录默认只在本机"
      Icon={LockKeyhole}
      items={[
        {
          title: "本地保存",
          body: "当前版本默认把记录保存在你的设备本地。不登录也可以使用，记录不会因为没有账号而上传到云端。",
        },
        {
          title: "照片处理",
          body: "拍照识别仅用于辅助填写记录。你可以选择识别后不保存照片；导出数据时也不会包含照片原图文件。",
        },
        {
          title: "数据导出",
          body: "你可以在“我的”页面导出 JSON 或 CSV。JSON 适合完整备份，CSV 适合用表格查看。导出内容包含记录文本、时间、类型、颜色、状态、习惯标签和照片引用信息。",
        },
        {
          title: "清空数据",
          body: "清空本地数据会删除本机记录，操作前会二次确认。建议先导出备份，再执行清空。",
        },
      ]}
      footer="如果你持续感到不适，请结合自身情况及时咨询专业人士。拉了吗只帮助观察和记录，不替代专业判断。"
    />
  );
}
