# Supabase PostgreSQL Setup

## 1. Create Project

Create a Supabase project and copy the PostgreSQL connection string.

Use the pooled connection string for deployed API environments when available. Use the direct connection string for local development if pooling is not configured.

## 2. Configure API

Create `.env` from `.env.example` and set:

```bash
DATABASE_URL=postgres://user:password@host:5432/db
```

If `DATABASE_URL` is empty, the API uses local JSON storage.

## 3. Create Records Table

Run:

```sql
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
```

The API also creates this schema automatically on startup, but keeping the SQL checked in makes deployment review explicit.

## 4. Start API

```bash
DATABASE_URL=postgres://user:password@host:5432/db npm run api
```

## 5. Verify

```bash
curl http://127.0.0.1:3000/health
curl http://127.0.0.1:3000/records
```

