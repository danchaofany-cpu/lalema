import type { BowelRecord, CreateManualRecordInput, CreatePhotoRecordInput, UpdateManualRecordInput } from "@lalema/shared";
import {
  createManualRecord,
  createPhotoRecord,
  markRecordSyncFailed,
  markRecordSynced,
  mergeBowelRecords,
  mergeBowelRecordsWithReport,
  softDeleteRecord,
  updateManualRecord,
} from "@lalema/shared";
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
  mergeRemoteRecords: (records: BowelRecord[]) => Promise<MergeRemoteRecordsResult>;
  markRecordsSynced: (records: BowelRecord[], syncedAt?: string) => Promise<number>;
  markRecordsSyncFailed: (records: BowelRecord[]) => Promise<number>;
  latestRecord: () => BowelRecord | null;
  visibleRecords: () => BowelRecord[];
  syncCandidateRecords: () => BowelRecord[];
  findRecord: (id: string) => BowelRecord | null;
};

type MergeRemoteRecordsResult = {
  remoteCount: number;
  addedRemote: number;
  usedRemote: number;
  keptLocal: number;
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
    const report = mergeBowelRecordsWithReport(get().records, remoteRecords);
    set({ records: report.mergedRecords });
    await Promise.all(report.mergedRecords.map((record) => upsertRecord(record)));
    return {
      remoteCount: remoteRecords.length,
      addedRemote: report.decisions.filter((decision) => decision.action === "added_remote").length,
      usedRemote: report.decisions.filter((decision) => decision.action === "used_remote").length,
      keptLocal: report.decisions.filter((decision) => decision.action === "kept_local").length,
    };
  },
  markRecordsSynced: async (records, syncedAt) => {
    const syncedById = new Map(records.map((record) => [record.id, markRecordSynced(record, syncedAt)]));
    const updatedRecords = get().records.map((record) => syncedById.get(record.id) ?? record);
    set({ records: updatedRecords });
    await Promise.all(Array.from(syncedById.values()).map((record) => upsertRecord(record)));
    return syncedById.size;
  },
  markRecordsSyncFailed: async (records) => {
    const failedById = new Map(records.map((record) => [record.id, markRecordSyncFailed(record)]));
    const updatedRecords = get().records.map((record) => failedById.get(record.id) ?? record);
    set({ records: updatedRecords });
    await Promise.all(Array.from(failedById.values()).map((record) => upsertRecord(record)));
    return failedById.size;
  },
  latestRecord: () => {
    return get().visibleRecords()[0] ?? null;
  },
  visibleRecords: () => {
    return get().records.filter((record) => record.deletedAt === null);
  },
  syncCandidateRecords: () => {
    return get().visibleRecords().filter((record) => record.syncStatus === "pending" || record.syncStatus === "failed");
  },
  findRecord: (id) => {
    return get().records.find((record) => record.id === id) ?? null;
  },
}));
