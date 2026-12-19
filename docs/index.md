# product

Products

Created from the Forge `express-service` golden path. Owned by `platform`, part of the
`forge` system.

## Endpoints

| Path | Auth | Purpose |
|---|---|---|
| `GET /healthz` | none | Liveness: the process is up |
| `GET /readyz` | none | Readiness: 503 until PostgreSQL answers |
| `GET /metrics` | none | Prometheus metrics (`http_requests_total`, `http_request_duration_seconds`) |
| `GET /openapi.json`, `GET /docs` | none | OpenAPI document and Swagger UI |
| `GET /items`, `GET /items/{id}` | role `product:read` | Example resource |
| `POST /items`, `PUT /items/{id}`, `DELETE /items/{id}` | role `product:write` | Example resource |

## Authentication

Send a Keycloak access token from realm `forge` as `Authorization: Bearer <token>`. The service
checks the signature against the realm JWKS, the issuer, the expiry, and that the token was
issued for client `product` (`aud` contains it, or `azp` equals it).

Roles are read from the token's `resource_access.product.roles` (client roles, the
Keycloak default) and `realm_access.roles` (realm roles).

## Environments

| Environment | URL | Namespace |
|---|---|---|
| dev | <https://product.dev.forge.localtest.me> | `platform-dev` |

Deployments are driven by Argo CD from `dev-forge-tiger/forge-gitops` (`dev/product/`).
CI writes the image tag there after every build on `main`.

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `8080` | |
| `LOG_LEVEL` | `info` | `fatal` … `trace`, `silent` |
| `OIDC_ISSUER_URL` | | Keycloak realm URL |
| `OIDC_AUDIENCE` | | Keycloak client ID (`product`) |
| `DATABASE_URL` | | From Secret `product-db-app` (CloudNativePG) |

## Database

PostgreSQL is a CloudNativePG cluster `product-db` created by the Helm chart. The
schema lives in `prisma/schema.prisma`; migrations in `prisma/migrations/` are applied by the
`migrate` init container before each new version starts.
