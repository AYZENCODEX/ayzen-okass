/**
 * Stand-in for the monolith's lib/module-oidc-login.ts.
 *
 * The real file starts a cross-product "Continue with AYZEN" OIDC round
 * trip — it only makes sense when Okass runs alongside the rest of the
 * AYZEN platform (it needs that platform's OIDC provider, its
 * module-registry, and Sylo's OIDC client/discovery code). This standalone
 * Okass repo has none of that, so OkasSsoStart (components/coaching/okas/
 * sso-start.tsx) falls straight through to the password-login fallback
 * instead of erroring. Wire this up to a real OIDC provider if you deploy
 * Okass next to the AYZEN platform again.
 */
export async function startModuleOidcLogin(
  _moduleId: string,
  _opts: { returnToPath: string },
): Promise<void> {
  window.location.replace("/login");
}
