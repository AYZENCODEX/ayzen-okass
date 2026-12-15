/**
 * Stand-in for the monolith's lib/subdomain-app.ts.
 *
 * The real file detects which of a dozen AYZEN products the current
 * hostname belongs to, via @ayzen/module-registry (shared, cross-product).
 * This standalone repo only ever serves Okass, so there's nothing to
 * detect — components/console/error-pages.tsx only needs the "go home"
 * path, which is fixed. See README.md "What was simplified".
 */
export function getCurrentSubdomainApp(): { id: "okas"; homePath: string } {
  return { id: "okas", homePath: "/student-portal" };
}
