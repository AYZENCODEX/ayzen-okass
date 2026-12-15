/**
 * routes/index.ts (Okass standalone repo)
 * ─────────────────────────────────────────────
 * Hand-trimmed from the AYZEN monolith's routes/index.ts (393 lines, every
 * product mounted in one file). Kept only the Okass/coaching/student/portal
 * routers and their exact mount order from the original; every other
 * product's router (vault, finance, projects, mailbox, ...) was dropped.
 */
import { Router } from "express";

import coachingGatewayRouter, { coachingGatewayWebhookRouter } from "./coaching-gateway";
import coachingMessagesRouter, { coachingWhatsappWebhookRouter } from "./coaching-messages";
import coachingTestsRouter from "./coaching-tests";
import coachingConsoleRouter from "./coaching-console";
import coachingAdminConsoleRouter from "./coaching-admin-console";
import coachingRouter from "./coaching";
import coachingBatchesRouter from "./coaching-batches";
import coachingStudentsRouter from "./coaching-students";
import coachingSyllabusRouter from "./coaching-syllabus";
import coachingPresenceRouter from "./coaching-presence";
import coachingPresenceReportRouter from "./coaching-presence-report";
import coachingPaymentsRouter from "./coaching-payments";
import coachingBillingRouter from "./coaching-billing";
import coachingNotesRouter from "./coaching-notes";
import coachingPrivacyRouter from "./coaching-privacy";
import coachingOpsRouter from "./coaching-ops";
import coachingFinanceCommsRouter from "./coaching-finance-comms";
import studentPortalRouter from "./student-portal";
import studentLinkRouter from "./student-link";
import studentInviteRouter from "./student-invite";
import { createStudentAppRouter, sqlStudentAppRepo } from "../portal/student-app";
import { requireAuth } from "../middlewares/auth";

const router: Router = Router();

// Coaching public webhooks: signed, raw body, mount these BEFORE any
// express.json() body parser in your server bootstrap.
router.use("/webhooks/coaching", coachingGatewayWebhookRouter);
router.use("/webhooks/coaching", coachingWhatsappWebhookRouter);

router.use(coachingRouter);
router.use(coachingBatchesRouter);
router.use(coachingStudentsRouter);
router.use(coachingSyllabusRouter);
router.use(coachingPresenceRouter);
router.use(coachingPresenceReportRouter);
router.use(coachingPaymentsRouter);
router.use(coachingBillingRouter);
router.use(coachingNotesRouter);
router.use(coachingPrivacyRouter);
router.use(coachingOpsRouter);
router.use(coachingFinanceCommsRouter);
router.use("/coaching", coachingGatewayRouter);
router.use("/coaching", coachingMessagesRouter);
router.use("/coaching", coachingTestsRouter);
router.use("/coaching", coachingConsoleRouter);
router.use(coachingAdminConsoleRouter);

// Okass student portal: self-scoped reads for a student's own record.
router.use(studentPortalRouter);
router.use(studentLinkRouter); // redeem-code linking
router.use(studentInviteRouter); // one-time invite-link signup

// Okass student APP (/student in the web client): schedule, class detail,
// etc. — every route resolves the student from the session and re-checks
// ownership, plus a guard that keeps staff accounts off the student surface.
router.use(createStudentAppRouter({ auth: requireAuth, repo: sqlStudentAppRepo }));

export default router;
