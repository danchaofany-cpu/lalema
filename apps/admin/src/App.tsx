import { useEffect, useMemo, useState } from "react";
import type { BowelRecord } from "@lalema/shared";
import { fetchFilteredRecords, fetchHealth, type HealthResponse } from "./api";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:3000";

type LoadState = "idle" | "loading" | "ready" | "error";

export function App() {
  const [apiBaseUrl, setApiBaseUrl] = useState(DEFAULT_API_BASE_URL);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthState, setHealthState] = useState<LoadState>("idle");
  const [healthError, setHealthError] = useState("");
  const [records, setRecords] = useState<BowelRecord[]>([]);
  const [recordsState, setRecordsState] = useState<LoadState>("idle");
  const [recordsError, setRecordsError] = useState("");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [deviceIdFilter, setDeviceIdFilter] = useState("");

  const visibleRecords = useMemo(() => records.filter((record) => !record.deletedAt), [records]);
  const deletedRecords = records.length - visibleRecords.length;
  const syncedRecords = useMemo(() => records.filter((record) => record.syncStatus === "synced").length, [records]);
  const pendingRecords = records.length - syncedRecords;

  async function refreshHealth() {
    setHealthState("loading");
    setHealthError("");
    try {
      setHealth(await fetchHealth(apiBaseUrl));
      setHealthState("ready");
    } catch (error) {
      setHealth(null);
      setHealthError(error instanceof Error ? error.message : "Health request failed");
      setHealthState("error");
    }
  }

  async function refreshRecords() {
    setRecordsState("loading");
    setRecordsError("");
    try {
      setRecords(
        await fetchFilteredRecords(apiBaseUrl, {
          userId: userIdFilter.trim() || undefined,
          deviceId: deviceIdFilter.trim() || undefined,
        }),
      );
      setRecordsState("ready");
    } catch (error) {
      setRecords([]);
      setRecordsError(error instanceof Error ? error.message : "Records request failed");
      setRecordsState("error");
    }
  }

  useEffect(() => {
    void refreshHealth();
    void refreshRecords();
    // Run once with the default API URL. Manual refresh handles later edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">拉了吗 Admin</p>
          <h1>开发后台</h1>
        </div>
        <div className="api-control">
          <label htmlFor="apiBaseUrl">API 地址</label>
          <input
            id="apiBaseUrl"
            value={apiBaseUrl}
            onChange={(event) => setApiBaseUrl(event.target.value)}
            spellCheck={false}
          />
        </div>
      </header>

      <section className="filter-bar" aria-label="记录过滤">
        <div className="api-control">
          <label htmlFor="userIdFilter">用户 ID</label>
          <input id="userIdFilter" value={userIdFilter} onChange={(event) => setUserIdFilter(event.target.value)} placeholder="guest" />
        </div>
        <div className="api-control">
          <label htmlFor="deviceIdFilter">设备 ID</label>
          <input id="deviceIdFilter" value={deviceIdFilter} onChange={(event) => setDeviceIdFilter(event.target.value)} placeholder="device_..." />
        </div>
        <button type="button" onClick={refreshRecords} disabled={recordsState === "loading"}>
          应用过滤
        </button>
      </section>

      <section className="summary-grid" aria-label="API 状态概览">
        <StatusPanel
          title="API 健康"
          value={health?.status === "ok" ? "正常" : "未连接"}
          detail={health ? health.service : healthError || "等待检查"}
          state={healthState}
          actionLabel="刷新健康"
          onRefresh={refreshHealth}
        />
        <StatusPanel
          title="记录总数"
          value={`${records.length}`}
          detail={`可见 ${visibleRecords.length} 条，已删除 ${deletedRecords} 条`}
          state={recordsState}
          actionLabel="刷新记录"
          onRefresh={refreshRecords}
        />
        <StatusPanel
          title="同步状态"
          value={`${syncedRecords}`}
          detail={`已同步 ${syncedRecords} 条，待处理 ${pendingRecords} 条`}
          state={recordsState}
          actionLabel="刷新同步"
          onRefresh={refreshRecords}
        />
      </section>

      <section className="records-panel">
        <div className="panel-heading">
          <div>
            <h2>记录列表</h2>
            <p>{recordsState === "ready" ? `最近同步 ${formatClock(new Date().toISOString())}` : "等待记录数据"}</p>
          </div>
          <button type="button" onClick={refreshRecords} disabled={recordsState === "loading"}>
            {recordsState === "loading" ? "刷新中" : "刷新"}
          </button>
        </div>

        {recordsError ? <div className="inline-error">{recordsError}</div> : null}

        {recordsState !== "error" && records.length === 0 ? (
          <div className="empty-state">暂无记录</div>
        ) : (
          <div className="records-table" role="table" aria-label="排便记录">
            <div className="table-row table-head" role="row">
              <span role="columnheader">时间</span>
              <span role="columnheader">Bristol</span>
              <span role="columnheader">颜色</span>
              <span role="columnheader">形状</span>
              <span role="columnheader">状态</span>
              <span role="columnheader">来源</span>
              <span role="columnheader">同步</span>
              <span role="columnheader">设备</span>
              <span role="columnheader">保留策略</span>
            </div>
            {records.map((record) => (
              <RecordRow key={record.id} record={record} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

type StatusPanelProps = {
  title: string;
  value: string;
  detail: string;
  state: LoadState;
  actionLabel: string;
  onRefresh: () => void;
};

function StatusPanel({ title, value, detail, state, actionLabel, onRefresh }: StatusPanelProps) {
  return (
    <article className={`status-panel ${state}`}>
      <div>
        <h2>{title}</h2>
        <strong>{state === "loading" ? "检查中" : value}</strong>
        <p>{detail}</p>
      </div>
      <button type="button" onClick={onRefresh} disabled={state === "loading"}>
        {state === "loading" ? "处理中" : actionLabel}
      </button>
    </article>
  );
}

function RecordRow({ record }: { record: BowelRecord }) {
  return (
    <div className={record.deletedAt ? "table-row deleted" : "table-row"} role="row">
      <span role="cell" data-label="时间">
        {formatClock(record.recordedAt)}
      </span>
      <span role="cell" data-label="Bristol">
        {record.bristolType} 型
      </span>
      <span role="cell" data-label="颜色">
        {record.color}
      </span>
      <span role="cell" data-label="形状">
        {record.shape}
      </span>
      <span role="cell" data-label="状态">
        <StatusBadge tendency={record.tendency} deleted={Boolean(record.deletedAt)} />
      </span>
      <span role="cell" data-label="来源">
        {record.inputType === "photo" ? "拍照" : "手动"}
      </span>
      <span role="cell" data-label="同步">
        <SyncBadge syncStatus={record.syncStatus} />
        <small>{record.lastSyncedAt ? formatClock(record.lastSyncedAt) : "未同步"}</small>
      </span>
      <span role="cell" data-label="设备">
        {record.deviceId}
      </span>
      <span role="cell" data-label="保留策略">
        {record.deletedAt ? "已删除" : formatRetention(record.photoRetention)}
      </span>
    </div>
  );
}

function SyncBadge({ syncStatus }: { syncStatus: BowelRecord["syncStatus"] }) {
  if (syncStatus === "synced") {
    return <span className="badge ok">已同步</span>;
  }

  if (syncStatus === "failed") {
    return <span className="badge warn">失败</span>;
  }

  return <span className="badge watch">待同步</span>;
}

function StatusBadge({ tendency, deleted }: { tendency: BowelRecord["tendency"]; deleted: boolean }) {
  const className = deleted ? "badge muted" : `badge ${tendencyClassName(tendency)}`;
  return <span className={className}>{deleted ? "已删除" : tendency}</span>;
}

function tendencyClassName(tendency: BowelRecord["tendency"]) {
  if (tendency === "正常") return "ok";
  if (tendency === "需留意") return "warn";
  return "watch";
}

function formatRetention(retention: BowelRecord["photoRetention"]) {
  if (retention === "delete_after_analysis") return "分析后删除";
  if (retention === "keep_for_history") return "保留历史";
  return "不上传";
}

function formatClock(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
