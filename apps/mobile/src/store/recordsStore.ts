import type { BowelRecord, CreateManualRecordInput, CreatePhotoRecordInput, UpdateManualRecordInput } from "@lalema/shared";
import { createManualRecord, createPhotoRecord, markRecordSynced, mergeBowelRecords, softDeleteRecord, updateManualRecord } from "@lalema/shared";
import { create } from "zustand";
import { getOrCreateDeviceId } from "../data/deviceIdentityRepository";
import { listRecords, softDeleteAllRecords, softDeleteRecordById, upsertRecord } from "../data/recordsRepository";

type RecordsState = {
  records: BowelRecord[];
  isHydrated: boolean;
  deviceId: string;
  hydrate: () => Promise<void>;
  addManualRecord: (input: CreateManualRecordInput) => BowelRecord;
  addPhotoRecord: (input: CreatePhotoRecordInput) => BowelRecord;
  updateManualRecord: (id: string, input: UpdateManualRecordInput) => BowelRecord | null;
  deleteRecord: (id: string) => BowelRecord | null;
  clearAllRecords: () => void;
  mergeRemoteRecords: (records: BowelRecord[]) => Promise<number>;
  markRecordsSynced: (records: BowelRecord[], syncedAt?: string) => Promise<number>;
  latestRecord: () => BowelRecord | null;
  visibleRecords: () => BowelRecord[];
  findRecord: (id: string) => BowelRecord | null;
};

export const useRecordsStore = create<RecordsState>((set, get) => ({
  records: [],
  isHydrated: false,
  deviceId: "guest-device",
  hydrate: async () => {
    const deviceId = await getOrCreateDeviceId();
    const records = await listRecords();
    set({ records, deviceId, isHydrated: true });
  },
  addManualRecord: (input) => {
    const record = createManualRecord({ ...input, deviceId: get().deviceId });
    set((state) => ({
      records: [record, ...state.records],
    }));
    void upsertRecord(record);
    return record;
  },
  addPhotoRecord: (input) => {
    const record = createPhotoRecord({ ...input, deviceId: get().deviceId });
    set((state) => ({
      records: [record, ...state.records],
    }));
    void upsertRecord(record);
    return record;
  },
  updateManualRecord: (id, input) => {
    const existing = get().records.find((record) => record.id === id);
    if (!existing) {
      return null;
    }

    const updated = updateManualRecord(existing, input);
    set((state) => ({
      records: state.records.map((record) => (record.id === id ? updated : record)),
    }));
    void upsertRecord(updated);
    return updated;
  },
  deleteRecord: (id) => {
    const existing = get().records.find((record) => record.id === id);
    if (!existing) {
      return null;
    }

    const deleted = softDeleteRecord(existing);
    set((state) => ({
      records: state.records.map((record) => (record.id === id ? deleted : record)),
    }));
    void softDeleteRecordById(id, deleted.deletedAt ?? deleted.updatedAt);
    return deleted;
  },
  clearAllRecords: () => {
    const now = new Date().toISOString();
    set((state) => ({
      records: state.records.map((record) => (record.deletedAt === null ? { ...record, updatedAt: now, deletedAt: now } : record)),
    }));
    void softDeleteAllRecords(now);
  },
  mergeRemoteRecords: async (remoteRecords) => {
    const mergedRecords = mergeBowelRecords(get().records, remoteRecords);
    set({ records: mergedRecords });
    await Promise.all(mergedRecords.map((record) => upsertRecord(record)));
    return remoteRecords.length;
  },
  markRecordsSynced: async (records, syncedAt) => {
    const syncedById = new Map(records.map((record) => [record.id, markRecordSynced(record, syncedAt)]));
    const updatedRecords = get().records.map((record) => syncedById.get(record.id) ?? record);
    set({ records: updatedRecords });
    await Promise.all(Array.from(syncedById.values()).map((record) => upsertRecord(record)));
    return syncedById.size;
  },
  latestRecord: () => {
    return get().visibleRecords()[0] ?? null;
  },
  visibleRecords: () => {
    return get().records.filter((record) => record.deletedAt === null);
  },
  findRecord: (id) => {
    return get().records.find((record) => record.id === id) ?? null;
  },
}));
