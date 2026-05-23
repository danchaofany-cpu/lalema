import { Sparkles } from "lucide-react-native";
import { InfoPage } from "../src/components/InfoPage";

export default function AiInfoScreen() {
  return (
    <InfoPage
      title="AI 识别～"
      subtitle="辅助填写，保存前可修改"
      Icon={Sparkles}
      items={[
        {
          title: "识别内容",
          body: "AI 会尝试识别 Bristol 类型、颜色和状态倾向，并生成一段简单解释，帮助你更快完成记录。",
        },
        {
          title: "结果需要确认",
          body: "识别结果可能受到光线、角度、照片清晰度影响。保存前请按你的实际观察修改，不要把 AI 结果当成最终判断。",
        },
        {
          title: "失败也能继续",
          body: "如果识别服务暂时不可用，你仍然可以手动选择类型、颜色、状态、时间、备注和习惯标签。",
        },
        {
          title: "不做诊断",
          body: "拉了吗不会根据照片给出疾病诊断，也不会替代医生或专业意见。它的作用是帮你把变化记录下来。",
        },
      ]}
      footer="上线前我们会继续强化失败提示和照片处理策略，让拍照辅助既方便，也不打扰手动记录。"
    />
  );
}
