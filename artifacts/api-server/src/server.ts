/**
 * server.ts (Okass standalone repo)
 * ─────────────────────────────────────────────
 * A small, from-scratch bootstrap — the monolith's own entrypoint
 * (index.ts + app.ts, ~750 lines combined) wires up every product's cron
 * jobs, migration runner, and middleware stack, none of which is Okass's
 * to own. This is just enough to mount the Okass routers.
 */
import express from "express";
import okasRouter from "./routes/index";

const app = express();

// Webhooks need the raw body for signature verification — mount the
// webhook-only part of the router before express.json(), matching the
// comment in routes/index.ts.
app.use(express.json());
app.use("/api", okasRouter);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`Okass API listening on :${port}`);
});
