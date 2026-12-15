/**
 * route-config.tsx (Okass standalone repo)
 * ─────────────────────────────────────────────
 * Hand-trimmed from the AYZEN monolith's route-config.tsx: kept only the
 * entries that render Okass/coaching/student pages (the monolith's own
 * "// OKAS (coaching)" section). Every other product's routes (admin
 * console, Sylo, Nexta, vault, finance, ...) were intentionally dropped,
 * not just hidden — see README.md for the full list of what was cut.
 */

import { lazy } from "react";
import type { LazyExoticComponent, ComponentType } from "react";

export type AnyComponent = LazyExoticComponent<ComponentType<any>>;

export interface RouteConfig {
  path: string;
  component: AnyComponent;
  adminOnly?: boolean;
  allowedRoles?: string[];
}

// Okass staff console (teacher/admin side) — one page, path-driven internal view.
const CoachingPage = lazy(() => import("@/pages/coaching/page"));
// Okass student portal (a student sees only their own record).
const StudentPortalPage = lazy(() => import("@/pages/user/student-portal"));
// Okass student app — its own shell and its own self-scoped API.
const StudentAppPage = lazy(() => import("@/pages/student"));

// Nothing in this standalone repo needs an admin-only route split; kept as an
// empty array so App.tsx's shape (ADMIN_ROUTES + USER_ROUTES) still matches
// the monolith's for anyone diffing against it later.
export const ADMIN_ROUTES: RouteConfig[] = [];

export const USER_ROUTES: RouteConfig[] = [
  { path: "/portal", component: StudentPortalPage },
  { path: "/student-portal", component: StudentPortalPage },
  { path: "/student", component: StudentAppPage },
  { path: "/student/:rest*", component: StudentAppPage },
  { path: "/teacher", component: CoachingPage },
  { path: "/teacher/console", component: CoachingPage },
  { path: "/teacher/messages", component: CoachingPage },
  { path: "/teacher/messages/templates", component: CoachingPage },
  { path: "/teacher/messages/broadcast", component: CoachingPage },
  { path: "/teacher/tests", component: CoachingPage },
  { path: "/teacher/tests/results", component: CoachingPage },
  { path: "/teacher/payments/discounts", component: CoachingPage },
  { path: "/teacher/payments/expenses", component: CoachingPage },
  { path: "/teacher/batches", component: CoachingPage },
  { path: "/teacher/batches/new", component: CoachingPage },
  { path: "/teacher/batches/edit/:id", component: CoachingPage },
  { path: "/teacher/batches/progress", component: CoachingPage },
  { path: "/teacher/batches/syllabus/:id", component: CoachingPage },
  { path: "/teacher/batches/view/:id", component: CoachingPage },
  { path: "/teacher/batches/merge", component: CoachingPage },
  { path: "/teacher/requests", component: CoachingPage },
  { path: "/teacher/plans", component: CoachingPage },
  { path: "/teacher/admin", component: CoachingPage },
  { path: "/teacher/teachers", component: CoachingPage },
  { path: "/teacher/teachers/:id", component: CoachingPage },
  { path: "/teacher/teachers/:id/pay", component: CoachingPage },
  { path: "/teacher/teachers/:id/info", component: CoachingPage },
  { path: "/teacher/teachers/:id/students", component: CoachingPage },
  { path: "/teacher/inbox", component: CoachingPage },
  { path: "/teacher/batches/payment", component: CoachingPage },
  { path: "/teacher/students/new", component: CoachingPage },
  { path: "/teacher/students", component: CoachingPage },
  { path: "/teacher/students/view/:id", component: CoachingPage },
  { path: "/teacher/students/360/:id", component: CoachingPage },
  { path: "/teacher/students/edit/:id", component: CoachingPage },
  { path: "/teacher/students/tests", component: CoachingPage },
  { path: "/teacher/students/progress", component: CoachingPage },
  { path: "/teacher/calendar", component: CoachingPage },
  { path: "/teacher/m/attendance", component: CoachingPage },
  { path: "/teacher/presence", component: CoachingPage },
  { path: "/teacher/presence/batch/:id", component: CoachingPage },
  { path: "/teacher/presence/report", component: CoachingPage },
  { path: "/teacher/payments", component: CoachingPage },
  { path: "/teacher/payments/record", component: CoachingPage },
  { path: "/teacher/payments/due", component: CoachingPage },
  { path: "/teacher/payments/verify", component: CoachingPage },
  { path: "/teacher/payments/invoices", component: CoachingPage },
  { path: "/teacher/payments/history", component: CoachingPage },
  { path: "/teacher/payments/revenue", component: CoachingPage },
  { path: "/teacher/guardians", component: CoachingPage },
  { path: "/teacher/guardians/view/:phone", component: CoachingPage },
  { path: "/teacher/notes", component: CoachingPage },
  { path: "/teacher/subscription", component: CoachingPage },
  { path: "/teacher/settings", component: CoachingPage },
  { path: "/teacher/security", component: CoachingPage },
  { path: "/teacher/developer", component: CoachingPage },
  { path: "/teacher/connectors", component: CoachingPage },
  { path: "/teacher/payments/method", component: CoachingPage },
];
