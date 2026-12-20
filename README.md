# product

Products

An Express 5 service on Node.js 22 and PostgreSQL, created from the Forge `express-service` golden path.
Owner: `platform`. Docs: TechDocs in the portal (`docs/`).

## Run locally

Needs Node.js 22.12+, corepack and a PostgreSQL you can reach (e.g. `podman run -d -p 5432:5432
-e POSTGRES_PASSWORD=dev postgres:18-alpine`).

```sh
corepack enable
pnpm install                 # also generates the Prisma client
export DATABASE_URL=postgresql://postgres:dev@localhost:5432/postgres
export OIDC_ISSUER_URL=https://keycloak.forge.localtest.me/realms/forge
export OIDC_AUDIENCE=product
pnpm exec prisma migrate deploy
pnpm dev                     # tsx watch on :8080
```

Then open <http://localhost:8080/docs>. `/items` needs a Keycloak access token whose client
roles include `product:read` (GET) or `product:write` (POST, PUT, DELETE).

## Test and lint

```sh
pnpm lint    # eslint + tsc --noEmit
pnpm test    # vitest; no database or network needed (in-memory store, local JWKS)
pnpm build
```

After changing routes or schemas run `pnpm openapi` to refresh the committed `openapi.json`
(the catalog's API page reads it; a test fails while it is stale).

## Change the database schema

Edit `prisma/schema.prisma`, then `pnpm db:migrate --name <change>` against your local
PostgreSQL and commit the new folder under `prisma/migrations/`. In Kubernetes the `migrate`
init container runs `prisma migrate deploy` before the new version starts.

## Deploy

Push to `main`. The CI workflow (`.github/workflows/ci.yml`, the platform's reusable pipeline)
lints, tests, builds and scans the image, pushes it to `ghcr.io/dev-forge-tiger/product`
and bumps `image.tag` in `dev-forge-tiger/forge-gitops` (`dev/product/values.yaml`).
Argo CD then syncs the Helm chart in `charts/product/` to namespace `platform-dev`:
<https://product.dev.forge.localtest.me>.

## Layout

| Path | What |
|---|---|
| `src/main.ts` | Process wiring and graceful shutdown |
| `src/app.ts` | `createApp()`: middleware, probes, metrics, docs, error handling |
| `src/auth/` | Keycloak JWT verification and `requireRole()` middleware |
| `src/items/` | Example resource (router, zod schemas, Prisma store). Replace it with your own |
| `src/db.ts`, `src/openapi.ts` | Prisma client and readiness ping; the OpenAPI document |
| `src/config.ts`, `src/logger.ts`, `src/metrics.ts` | Env config (zod), JSON logs (pino), RED metrics |
| `prisma/` | Schema and migrations |
| `charts/product/` | Helm chart: Deployment, Service, Ingress, HPA, ServiceMonitor, CloudNativePG cluster |
| `test/` | Vitest + Supertest |

The service follows the Forge service contract (ports, probes, metrics, auth, labels); keep
those parts as they are so the platform's dashboards, probes and SSO keep working.

## Releases

`release/1.0` is the 1.0 release branch: fixes merged here get a signed image (no dev deploy) and reach prod through `promote` (Forge ADR 0013).
