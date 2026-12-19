/** Identity of this service, used in the OpenAPI document and for role names. */
export const service = {
  name: 'product',
  description: "Products",
  version: '0.1.0',
} as const;

/** Keycloak roles created by the scaffolder (service contract, "Auth"). */
export const roles = {
  read: `${service.name}:read`,
  write: `${service.name}:write`,
} as const;
