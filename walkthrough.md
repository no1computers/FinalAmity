# Security Summary

**Reviewed Files**: 26
**Issues Resolved**: 5

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Rich HTML & Attribute Injection | `server.ts` | 432–492 | Rich blog HTML sanitization missed HTML-entity obfuscated `javascript:`/`vbscript:` schemes, slash-separated event attributes (such as `<img/onerror=...>`), `<meta>`/`<link>`/`<base>`/`<math>` tags, `srcdoc`, and unsafe CSS `expression()`/`url()` properties. | High | Fixed | Added `isSafeRichUrlAttr` entity-decoding URL scheme allowlisting (`#`, `/`, `http://`, `https://`, `mailto:`, `tel:`) and tightened `sanitizeRichBlogHtml` to strip dangerous tags, slash-delimited handlers, `srcdoc`, and unsafe CSS directives. |
| Production HTTP Transport Enforcement | `server.ts` | 2097–2148 | Incoming plain-HTTP production traffic behind Render's TLS proxy was not automatically redirected to HTTPS at the application edge. | Medium | Fixed | Added a 301 HTTP-to-HTTPS redirect middleware for non-localhost requests in production (excluding `/api/health`) and enforced `Strict-Transport-Security` over TLS. |
| Unbounded Memory Growth in Rate Limiter | `server.ts` | 381–426 | Per-IP sliding-window buckets in `createRateLimiter` pruned lazily on key hit, allowing sustained distributed traffic to grow the in-memory `Map` indefinitely. | Medium | Fixed | Added bounded bucket capacity (`MAX_RATE_BUCKETS = 10_000`) with expired-entry sweeping and oldest-key eviction to prevent memory exhaustion. |
| Unbounded Outbound Network Requests | `server.ts` | 275–287 | Numerous Supabase Auth, REST, Storage, and Resend `fetch()` calls lacked request timeouts, risking hung worker connections when an upstream service stalls. | Medium | Fixed | Introduced `fetchWithTimeout` with `AbortController` timeouts (8s default, 5s health probe, 15s image upload) across all upstream service calls. |
| Uploaded Image Preview CSP | `server.ts` | 2125 | Production `Content-Security-Policy` `img-src` omitted `blob:`, which could block client-side canvas image optimization previews in the CMS media uploader. | Low | Fixed | Added `blob:` to CSP `img-src` while keeping `script-src 'self'`, `connect-src 'self'`, and `object-src 'none'`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Security Response Headers & CSP | `server.ts` | Sets `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `X-Permitted-Cross-Domain-Policies`, production `Strict-Transport-Security`, and strict CSP while keeping preview iframe compatibility. |
| API Input Validation & Sanitization | `server.ts` | Validates plain-object request payloads, rejects prototype-pollution and query-operator keys (`__proto__`, `constructor`, `prototype`, `$*`), enforces strict field length/regex checks, and sanitizes text and rich blog HTML. |
| Cross-Origin & Cookie Security | `server.ts` | Validates `Origin` via `checkSameOrigin` on every state-changing `POST`/`PUT`/`PATCH`/`DELETE` route (returning HTTP `403` on cross-origin attempts) and stores admin refresh tokens in `HttpOnly`, `SameSite=Lax` cookies. |
| Authentication & Role Authorization | `server.ts` | Verifies bearer tokens against Supabase Auth on the server, enforces tenant scoping (`website_id = 'amity'`) and `master_admin`/`website_admin`/`editor` checks, and gates user creation and deletion behind `requireMasterAdmin`. |
| Rate Limiting & Payload Caps | `server.ts` | Bounds JSON bodies (`2mb` general, `12mb` image upload with 5 MB decoded limit and magic-byte image validation), catches malformed JSON (`400`) and oversized payloads (`413`), and applies bounded per-IP sliding-window rate limits. |
| Secrets & Environment Hygiene | `.env.example`, `.gitignore`, `render.yaml` | Keeps `.env*` gitignored, uses server-only `process.env` keys with zero `VITE_` secret exposure, and ensures `/api/health?check=db` returns only boolean status and latency without credentials. |
| Safe Client Rendering | `src/components/*.tsx` | Uses standard React JSX escaping on UI views and sanitizes rendered rich blog HTML on both server and client. |
| Dependency & Supply-Chain Hygiene | `package.json`, `package-lock.json` | Verified zero known vulnerabilities across `npm audit`. |

---

## PoC Verification

### Entity-Encoded URL & Slash-Attribute XSS in Blog Content

#### Summary
| Field | Value |
|---|---|
| Issue Type | Rich HTML & Attribute Sanitization Bypass |
| Impact | High |
| Affected File | `server.ts:432-492` |
| Test Scenario | Submitting blog content `<p><a href="ja&#x76;ascript:alert(1)">Click</a><img/onerror=alert(2) src="/ok.png"></p>` to `sanitizeRichBlogHtml` |

#### How It Was Fixed
Added HTML entity decoding in `isSafeRichUrlAttr` so URL schemes are checked after normalizing hex/decimal character references and stripping control characters, combined with a strict scheme allowlist (`#`, `/`, `http://`, `https://`, `mailto:`, `tel:`). Updated the event-attribute regex in `sanitizeRichBlogHtml` to match both whitespace- and slash-delimited attributes (`(?<=[\s/])`) and `srcdoc`/`formaction`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives inside `req.body.content` on `POST /api/blogs` or `PUT /api/blogs/:id` | Enters `validateBlogMutation` |
| 2 | Passes into `sanitizeRichBlogHtml` at `server.ts:454` | Strips `<script>`/`<svg>`/`<meta>`/`<link>`/`<base>` and removes `/onerror=alert(2)` |
| 3 | Reaches `isSafeRichUrlAttr` at `server.ts:432` | Decodes `ja&#x76;ascript:alert(1)` → `javascript:alert(1)`, fails allowlist, rewrites attribute to `href="#"` |
| 4 | Sanitized HTML stored and returned | **Handled Safely** |

#### Conclusion
**Fix Verified** - Entity-encoded `javascript:` links are neutralized to `#` and slash-separated inline event handlers are stripped before persistence or public rendering.

---

### Bounded Sliding-Window Rate Limiter Against Distributed Flood

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unbounded Memory Growth Under Rate-Limit Traffic |
| Impact | Medium |
| Affected File | `server.ts:381-426` |
| Test Scenario | Sending requests from `>10,000` distinct client IPs to `POST /api/leads` or `/api/*` |

#### How It Was Fixed
Added a hard cap (`MAX_RATE_BUCKETS = 10_000`) inside `createRateLimiter` that sweeps expired timestamps first and evicts the oldest tracked bucket when full.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request enters `apiLimiter`, `leadLimiter`, or `authLimiter` middleware | IP key resolved from Express `req.ip` (`trust proxy = 1`) |
| 2 | Bucket store check runs at `server.ts:396-409` | If `buckets.size >= 10_000`, expired entries are deleted, then oldest entry is evicted |
| 3 | Requests over threshold within window (`120/min` API, `20/15m` leads, `15/15m` auth) | Rejected cleanly with HTTP `429` without unbounded heap growth |

#### Conclusion
**Fix Verified** - Rate-limit bucket memory stays strictly bounded under distributed IP churn while enforcing per-IP limits.

---

### Cross-Origin POST Rejection & Unauthenticated Admin Access Guard

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Origin Mutation & Unauthorized Admin Route Access |
| Impact | High |
| Affected File | `server.ts:595-621`, `server.ts:3889` |
| Test Scenario | `POST /api/leads` with forged `Origin: https://evil.example` header, and `GET /api/admin/dashboard` without a bearer token |

#### How It Was Fixed
All state-changing routes run `checkSameOrigin` before database logic, and every `/api/admin/*` and blog mutation endpoint enforces `requireBlogAdmin` server-side token and role verification.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Cross-origin `POST /api/leads` with `Origin: https://evil.example` hits `checkSameOrigin` (`server.ts:595`) | Origin host mismatches request host and `APP_URL`, returning HTTP `403` |
| 2 | Unauthenticated `GET /api/admin/dashboard` hits `requireBlogAdmin` (`server.ts:1540`) | Missing bearer header immediately returns HTTP `401` (`AUTH_REQUIRED`) |
| 3 | Invalid prototype-pollution JSON payload (`{"__proto__": {"polluted": true}}`) on `POST /api/leads` hits `hasDangerousKeys` | Rejected cleanly with HTTP `400` |

#### Conclusion
**Fix Verified** - Cross-origin mutations, unauthenticated admin requests, and polluted payloads are blocked before any database write or sensitive read executes.
