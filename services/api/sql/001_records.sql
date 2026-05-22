CREATE TABLE IF NOT EXISTS bowel_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  deleted_at TIMESTAMPTZ,
  data JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bowel_records_user_device ON bowel_records(user_id, device_id);
CREATE INDEX IF NOT EXISTS idx_bowel_records_recorded_at ON bowel_records(recorded_at);
CREATE INDEX IF NOT EXISTS idx_bowel_records_deleted_at ON bowel_records(deleted_at);

