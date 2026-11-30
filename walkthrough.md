# Security Summary

**Reviewed Files**: 21
**Issues Resolved**: 0

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Security Response Headers & CSP | `server.ts` | Applies `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Strict-Transport-Security` (HTTPS production), and a locked-down Content Security Policy while preserving preview iframe compatibility. |
| API Input Validation & Sanitization | `server.ts` | Validates plain-object structure, rejects prototype-pollution or operator keys (`__proto__`, `constructor`, `$*`), enforces strict length/regex checks on `name`, `email`, `phone`, `countryCode`, and `source`, and strips angle brackets and control characters. |
| Cross-Origin & CSRF Guard | `server.ts` | Verifies the `Origin` header on `POST /api/leads` against the active host or `APP_URL`, rejecting mismatched cross-origin POST requests with HTTP `403`. |
| Rate Limiting & Payload Caps | `server.ts` | Caps JSON bodies at `16kb` with safe malformed-JSON error handling and applies bounded per-IP sliding-window rate limits (`20` lead submissions per 15 minutes; `60` API requests per minute). |
| Outbound Webhook & DB SSRF Protection | `server.ts` | Restricts `SUPABASE_API_URL` and optional `LEAD_WEBHOOK_URL` calls to public `https://` endpoints, validates table names against strict identifier rules, and blocks loopback, link-local, and private network IP ranges. |
| Secrets & Environment Hygiene | `.env.example`, `.gitignore` | Keeps `.env*` gitignored and documents empty server-only placeholders (`SUPABASE_API_URL`, `SUPABASE_API_KEY`, `SUPABASE_TABLE_NAME`, `APP_URL`) without `VITE_` browser exposure. |
| Safe Rendering & External Links | `src/components/*.tsx` | Uses React JSX auto-escaping exclusively (no raw HTML injection) and attaches `rel="noopener noreferrer"` to every external `target="_blank"` WhatsApp link. |
| Dependency Audit | `package.json`, `bun.lock` | `bun audit` verified zero known vulnerabilities across 261 installed packages. |
