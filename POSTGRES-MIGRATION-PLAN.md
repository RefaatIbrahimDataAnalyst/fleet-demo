# Production Migration Plan: SQLite -> Postgres (Minimal Change Strategy)

Goal: keep frontend unchanged and minimize backend refactor risk.

## Phase 1: Keep API contract stable

Do not change endpoint URLs or response shape.

- Keep all `/api/*` routes exactly the same.
- Keep current payloads and response fields.

## Phase 2: Introduce DB adapter layer

Current code uses `db.prepare(...).get/all/run` directly in routes.

Minimal-change approach:

1. Create a data-access module per domain (`vehiclesRepo`, `employeesRepo`, etc.).
2. Move SQL calls from route handlers into those modules.
3. Keep route logic and response format untouched.
4. Implement two adapters:
   - `sqliteAdapter` (existing behavior)
   - `pgAdapter` (new)

Benefit: migrate endpoint-by-endpoint without breaking all at once.

## Phase 3: Convert schema to Postgres

1. Translate `backend/sql/schema.sql` to Postgres DDL.
2. Map SQLite types to Postgres types:
   - `INTEGER PRIMARY KEY` -> `BIGSERIAL PRIMARY KEY`
   - `TEXT` -> `TEXT`
   - `REAL` -> `NUMERIC`
   - date text fields -> `DATE` / `TIMESTAMPTZ`
3. Recreate views in Postgres.

## Phase 4: Data migration

1. Export SQLite data to CSV per table.
2. Import into Postgres using `COPY`.
3. Validate row counts and spot-check records.

## Phase 5: Dual-run and cutover

1. Add env flag: `DB_DRIVER=sqlite|postgres`.
2. Run staging against Postgres.
3. Validate key flows:
   - login
   - vehicles CRUD
   - employees CRUD
   - services/expenses/reports
4. Switch production env to Postgres.

## Suggested package and env

- Install: `pg`
- Env variables:
  - `DB_DRIVER=postgres`
  - `DATABASE_URL=postgres://user:pass@host:5432/dbname`
  - `CORS_ORIGIN=https://fleet.yourcompany.com`

## Risk control checklist

- Add smoke tests for 10 critical endpoints before cutover.
- Snapshot backup before migration.
- Keep SQLite fallback for one release cycle.
- Monitor API error rates and slow queries after go-live.

## Estimated effort (pragmatic)

- Adapter extraction: 1-2 days
- Schema + views translation: 1-2 days
- Data migration + verification: 0.5-1 day
- Staging + cutover: 0.5-1 day

Total: ~3-6 working days depending on testing depth.
