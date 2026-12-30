# Pastebin Monster

Production runs at https://pastebin-monster.vercel.app in the Vercel project
`vlad-s-projects101/pastebin-monster`. Deploy from the repository root.
Vercel builds the Vite site and serves Fastify through `api/index.ts`.

## Configuration

Set these server-only variables separately for each deployed environment.

- `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` come from Turso. The API creates
  the entries table on first use. Existing local SQLite data stays local.
- `BLOB_READ_WRITE_TOKEN` must belong to a private Vercel Blob store.
- `CRON_SECRET` authenticates the daily cleanup request.

Use separate development resources for previews. Production credentials
are scoped to production. Never put secrets in Vite environment variables.

## Development

Run `pnpm install --frozen-lockfile`, then `pnpm dev:server` and
`pnpm dev:web` in separate terminals. The server defaults to port 3002
and a local libSQL file for text. Export a development Blob token in
the server shell for image uploads. Test with `pnpm build:server`,
`node --test packages/server/test.cjs` and `pnpm build:web`.

## Retention

Reading metadata renews a link for five minutes. Reading image bytes does
not renew it. The API denies expired links immediately. Creation, deletion
and the daily cleanup job remove expired records and up to 500 expired
images per sweep, including abandoned upload reservations. Provider backups
and physical erasure follow the providers' retention policies.
