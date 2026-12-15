/**
 * Type-only stand-in. module-auth-api.ts imports one type from the
 * monolith's real lib/sylo-oidc-callback.ts (325 lines of Sylo-specific
 * OIDC token-exchange logic) purely for its shape — not vendored here since
 * it's unrelated to Okass. See README.md "What was simplified".
 */
export interface SessionExchangeResult {
  token: string;
  user: { id: number; [key: string]: unknown };
  ayzenUserId?: number;
}
