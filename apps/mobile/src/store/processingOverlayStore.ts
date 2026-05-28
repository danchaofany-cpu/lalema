import { create } from "zustand";

type ProcessingOverlayState = {
  message: string;
  title: string;
  visible: boolean;
  hide: () => void;
  show: (copy: { message: string; title: string }) => void;
};

export const useProcessingOverlayStore = create<ProcessingOverlayState>((set) => ({
  message: "正在处理，请稍候。",
  title: "正在加载...",
  visible: false,
  hide: () => set({ visible: false }),
  show: (copy) => set({ ...copy, visible: true }),
}));
