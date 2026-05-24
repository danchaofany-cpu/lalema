import { MessageCircle } from "lucide-react-native";
import { InfoPage } from "../src/components/InfoPage";

export default function SupportScreen() {
  return (
    <InfoPage
      title="反馈与支持～"
      subtitle="遇到问题时可以这样反馈"
      Icon={MessageCircle}
      items={[
        {
          title: "反馈时带上这些信息",
          body: "如果你遇到记录、导出、拍照或趋势显示问题，可以附上手机型号、系统版本、App 版本、问题发生页面和大致操作步骤。",
        },
        {
          title: "不要发送敏感照片",
          body: "反馈问题时不建议发送排便照片。大多数问题只需要页面截图、错误描述和操作步骤就能定位。",
        },
        {
          title: "数据问题先导出备份",
          body: "如果准备清空数据或重新安装，建议先在“我的”页面导出 JSON 或 CSV，避免误删本地记录。",
        },
        {
          title: "当前联系方式",
          body: "正式上架前可以先使用应用商店后台的开发者联系方式。上架资料中会补充支持邮箱或支持网页。",
        },
      ]}
      footer="拉了吗会优先处理记录保存、导出、拍照权限和趋势显示相关问题。"
    />
  );
}
