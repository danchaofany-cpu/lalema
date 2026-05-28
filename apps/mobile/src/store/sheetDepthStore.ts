import { create } from "zustand";

type SheetDepthState = {
  depth: number;
  setDepth: (depth: number) => void;
};

const clampDepth = (value: number) => Math.min(1, Math.max(0, value));

export const useSheetDepthStore = create<SheetDepthState>((set) => ({
  depth: 0,
  setDepth: (depth) => set({ depth: clampDepth(depth) }),
}));
