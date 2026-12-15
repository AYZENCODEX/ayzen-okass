/**
 * Minimal placeholder login page.
 * The monolith's real pages/login.tsx is the shared, multi-product login
 * screen (OIDC dual-login, per-module role-host redirects, step-up 2FA,
 * Okass host detection among a dozen others) — intentionally not vendored
 * here, see App.tsx's header comment and README.md. This calls the same
 * POST /api/auth/login the real page does; replace with Okass's own
 * branded screen (and add 2FA step-up handling if you need it).
 */
import { useState } from "react";
import { useLocation } from "wouter";
import { getApiBase } from "@/lib/api-base";
import { useAuth } from "@/hooks/use-auth";

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch(`${getApiBase()}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message ?? "Login failed");
      login(data.user, data.token);
      setLocation("/student-portal");
    } catch (err: any) {
      setError(err?.message ?? "Login failed");
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h1>Okass — Sign in</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Sign in</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
