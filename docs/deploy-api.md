# API Deployment

## Target

Deploy `services/api` as a Docker web service and connect it to Supabase PostgreSQL through `DATABASE_URL`.

## Required Environment Variables

```bash
NODE_ENV=production
PORT=3000
DATABASE_URL=postgres://user:password@host:5432/db
VISION_PROVIDER=mock
CORS_ORIGINS=https://your-admin-domain.example
```

`DATABASE_URL` is required for production. Without it, the API falls back to local JSON storage, which is only suitable for development.

## Render

1. Connect the GitHub repository.
2. Use `render.yaml` as the Blueprint.
3. Set `DATABASE_URL` from Supabase.
4. Deploy.
5. Verify:

```bash
curl https://<render-service-url>/health
curl https://<render-service-url>/records
```

Expected health response:

```json
{
  "status": "ok",
  "service": "lalema-api"
}
```

## Docker Local Smoke Test

```bash
docker build -t lalema-api .
docker run --rm -p 3000:3000 \
  -e PORT=3000 \
  -e VISION_PROVIDER=mock \
  -e CORS_ORIGINS='*' \
  -e DATABASE_URL=postgres://user:password@host:5432/db \
  lalema-api
```

Then:

```bash
curl http://127.0.0.1:3000/health
```
