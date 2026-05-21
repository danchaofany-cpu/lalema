import type { BowelRecord, CreateManualRecordInput } from "@lalema/shared";
import { createManualRecord } from "@lalema/shared";
import { create } from "zustand";

type RecordsState = {
  records: BowelRecord[];
  addManualRecord: (input: CreateManualRecordInput) => BowelRecord;
  deleteRecord: (id: string) => void;
  latestRecord: () => BowelRecord | null;
};

export const useRecordsStore = create<RecordsState>((set, get) => ({
  records: [],
  addManualRecord: (input) => {
    const record = createManualRecord(input);
    set((state) => ({
      records: [record, ...state.records],
    }));
    return record;
  },
  deleteRecord: (id) => {
    const now = new Date().toISOString();
    set((state) => ({
      records: state.records.map((record) =>
        record.id === id ? { ...record, deletedAt: now, updatedAt: now } : record,
      ),
    }));
  },
  latestRecord: () => {
    return get().records.find((record) => record.deletedAt === null) ?? null;
  },
}));
