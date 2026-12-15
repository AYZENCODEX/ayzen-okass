/**
 * App.tsx (Okass standalone repo)
 * ─────────────────────────────────────────────
 * Hand-trimmed from the AYZEN monolith's App.tsx. Kept: auth/query/theme
 * providers, the Okass admin-host routing (lib/okas-admin.ts), the student
 * invite-signup public route, and the USER_ROUTES table (now Okass-only,
 * see lib/route-config.tsx).
 *
 * Deliberately dropped (platform-wide concerns that belonged to the whole
 * monolith, not to Okass — see README.md "What was simplified"):
 *   - multi-tenant subdomain detection (lib/subdomain-app.ts) and the
 *     cross-product role-host redirect (lib/role-hosts.ts) — this repo only
 *     ever serves Okass, so isOkasHost()/isOkasAdminContext() below are
 *     always called with the fixed id "okas" instead of a detected one.
 *   - the OIDC dual-login / Sylo rollout-flag gate (Season 3 of the
 *     monolith's OIDC roadmap) — unrelated to Okass.
 *   - AI chat / command search / keyboard shortcuts / custom-buttons
 *     overlays, dev-nav + plugins providers, every non-Okass public receipt
 *     page, and the ADMIN_ROUTES-driven platform admin console.
 */

import { lazy, Suspense, useEffect } from "react";
import { Switch, Route, Router as WouterRouter, Redirect, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";
import { getApiBase } from "@/lib/api-base";

setBaseUrl(getApiBase());
setAuthTokenGetter(() => localStorage.getItem("ayzen_token") ?? sessionStorage.getItem("ayzen_token"));

import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ErrorBoundary } from "@/components/error-boundary";
import { FullScreenLoader } from "@/components/console";
import { USER_ROUTES } from "@/lib/route-config";
import type { RouteConfig } from "@/lib/route-config";
import { isOkasAdminContext, isOkasHost, okasAdminCanonicalPath } from "@/lib/okas-admin";

const StudentInviteSignup = lazy(() => import("@/pages/user/student-invite-signup"));
const OkasAdminPage = lazy(() => import("@/pages/coaching/admin-console"));

// This repo only ever serves the Okass host — unlike the monolith, there's
// no hostname to detect it from, so it's a fixed id rather than a lookup.
const OKAS_APP_ID = "okas";

function OkasAdminHostPageImpl() {
  return <OkasAdminPage />;
}
const OkasAdminHostPage = lazy(async () => ({ default: OkasAdminHostPageImpl }));

function OkasAdminRoute() {
  const [path] = useLocation();
  const bare = path.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  const canonical = okasAdminCanonicalPath(path);
  if (bare !== canonical) return <Redirect to={canonical} />;
  return <ProtectedRoute component={OkasAdminHostPage} adminOnly={false} />;
}

// ── Minimal stand-in auth pages ────────────────────────────────────────────
// The monolith's real login/register/not-found pages are shared across every
// AYZEN product (multi-tenant OIDC, role-host redirects, branding for a
// dozen modules) — pulling them in would mean pulling in that unrelated
// machinery too. These are plain placeholders against the same /auth API;
// swap in Okass's own branded versions when you build this out.
import Login from "@/pages/login";
import Register from "@/pages/register";
import ForgotPassword from "@/pages/forgot-password";
import NotFound from "@/pages/not-found";

function ProtectedRoute({
  component: Component,
  ...rest
}: Omit<RouteConfig, "path"> & { [k: string]: any }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <FullScreenLoader label="Loading" />;
  if (!user) return <Redirect to="/login" />;
  return (
    <Suspense fallback={<FullScreenLoader label="Loading" />}>
      <Component {...rest} />
    </Suspense>
  );
}

function Router() {
  const [path] = useLocation();
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />

      <Route path="/student-invite/:token">
        {(params) => (
          <Suspense fallback={<FullScreenLoader label="Loading" />}>
            <StudentInviteSignup token={params.token} />
          </Suspense>
        )}
      </Route>

      {isOkasHost(OKAS_APP_ID) && isOkasAdminContext(OKAS_APP_ID, path) ? (
        <Route path="/admin">{() => <OkasAdminRoute />}</Route>
      ) : null}
      {isOkasHost(OKAS_APP_ID) ? (
        <Route path="/admin/*">{() => <OkasAdminRoute />}</Route>
      ) : null}

      {USER_ROUTES.map(({ path, component }) => (
        <Route key={path} path={path}>
          {() => <ProtectedRoute component={component} />}
        </Route>
      ))}

      <Route component={NotFound} />
    </Switch>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, gcTime: 5 * 60_000, refetchOnWindowFocus: false, retry: 1 },
  },
});

export default function App() {
  useEffect(() => {
    const saved = localStorage.getItem("ayzen_theme");
    document.documentElement.classList.toggle("dark", saved !== "light");
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
          </AuthProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
