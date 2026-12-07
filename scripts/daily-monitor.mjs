#!/usr/bin/env node
import fs from 'node:fs';
import tls from 'node:tls';

const DEFAULT_URL = 'https://amityonlineadmission.com';
const rawBase = (process.env.MONITOR_URL || process.argv[2] || DEFAULT_URL).trim();
const BASE_URL = rawBase.replace(/\/+$/, '');
const parsedBase = new URL(BASE_URL);
const IS_HTTPS = parsedBase.protocol === 'https:';
const REQUEST_TIMEOUT_MS = Number(process.env.MONITOR_TIMEOUT_MS || 15000);
const SLOW_WARNING_MS = Number(process.env.MONITOR_SLOW_MS || 3000);

/** @typedef {{ name: string; status: 'PASS' | 'WARN' | 'FAIL'; latencyMs?: number; detail: string }} CheckResult */
/** @type {CheckResult[]} */
const results = [];

function record(name, status, detail, latencyMs) {
  results.push({ name, status, detail, latencyMs });
}

async function timedFetch(targetUrl, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const start = performance.now();
  try {
    const res = await fetch(targetUrl, {
      redirect: options.redirect || 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Amity-Daily-Monitor/1.0',
        'Accept-Encoding': 'gzip, deflate, br',
        ...(options.headers || {}),
      },
    });
    const text = options.readBody === false ? '' : await res.text();
    const latencyMs = Math.round(performance.now() - start);
    return { ok: true, res, text, latencyMs };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      latencyMs,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function checkHomepageAndHeaders() {
  const first = await timedFetch(`${BASE_URL}/`);
  if (!first.ok) {
    record('Homepage Reachability (/)', 'FAIL', `Request failed: ${first.error}`, first.latencyMs);
    return;
  }

  const warm = first.latencyMs > SLOW_WARNING_MS ? await timedFetch(`${BASE_URL}/`) : null;
  const warmNote = warm?.ok ? ` | Warm retry: ${warm.latencyMs}ms` : '';

  if (first.res.status !== 200) {
    record('Homepage Reachability (/)', 'FAIL', `Expected 200, got HTTP ${first.res.status}`, first.latencyMs);
  } else if (first.latencyMs > SLOW_WARNING_MS) {
    record(
      'Homepage Reachability (/)',
      'WARN',
      `HTTP 200 but slow initial TTFB (${first.latencyMs}ms > ${SLOW_WARNING_MS}ms — possible Render cold start)${warmNote}`,
      first.latencyMs
    );
  } else {
    record('Homepage Reachability (/)', 'PASS', `HTTP 200 in ${first.latencyMs}ms`, first.latencyMs);
  }

  const headers = first.res.headers;
  const missingSec = [];
  if (headers.get('x-content-type-options') !== 'nosniff') missingSec.push('x-content-type-options');
  if (!headers.get('referrer-policy')) missingSec.push('referrer-policy');
  if (!headers.get('permissions-policy')) missingSec.push('permissions-policy');
  if (!headers.get('content-security-policy')) missingSec.push('content-security-policy');
  if (IS_HTTPS && !headers.get('strict-transport-security')) missingSec.push('strict-transport-security');
  const poweredBy = headers.get('x-powered-by');

  if (missingSec.length > 0 || poweredBy) {
    const issues = [];
    if (missingSec.length > 0) issues.push(`Missing: ${missingSec.join(', ')}`);
    if (poweredBy) issues.push(`x-powered-by exposed (${poweredBy})`);
    record('Security Headers & CSP', 'FAIL', issues.join('; '));
  } else {
    record('Security Headers & CSP', 'PASS', 'CSP, nosniff, Referrer-Policy, Permissions-Policy present; X-Powered-By stripped');
  }

  const hasCanonical = /<link\s+rel=["']canonical["']/i.test(first.text);
  const hasDescription = /<meta\s+name=["']description["']/i.test(first.text);
  if (!hasCanonical || !hasDescription) {
    record('Homepage SEO Meta', 'FAIL', `Missing ${!hasCanonical ? 'canonical ' : ''}${!hasDescription ? 'meta description' : ''}`);
  } else {
    record('Homepage SEO Meta', 'PASS', 'Canonical link and meta description rendered');
  }
}

async function checkApiAndDatabase() {
  const health = await timedFetch(`${BASE_URL}/api/health?check=db`);
  if (!health.ok) {
    record('API & DB Health (/api/health?check=db)', 'FAIL', `Request failed: ${health.error}`, health.latencyMs);
  } else {
    let json = null;
    try {
      json = JSON.parse(health.text);
    } catch {
      // ignore
    }

    const leakedSecretPattern = /(service_role|supabase_api_key|apiKey|password|Bearer\s+[A-Za-z0-9\-_.]+)/i;
    if (leakedSecretPattern.test(health.text)) {
      record('API & DB Health (/api/health?check=db)', 'FAIL', 'Potential credential/secret text detected in health response', health.latencyMs);
    } else if (health.res.status !== 200 || !json?.ok) {
      record('API & DB Health (/api/health?check=db)', 'FAIL', `HTTP ${health.res.status} / ok=${String(json?.ok)}`, health.latencyMs);
    } else if (json.databaseConfigured && json.dbConnected === false) {
      record('API & DB Health (/api/health?check=db)', 'FAIL', `Database configured but unreachable (${json.dbError || 'unknown error'})`, health.latencyMs);
    } else {
      const dbSummary = json.databaseConfigured
        ? `DB connected (${json.dbLatencyMs ?? '-'}ms)`
        : 'DB env not configured in this environment';
      record('API & DB Health (/api/health?check=db)', 'PASS', `HTTP 200 | ${dbSummary}`, health.latencyMs);
    }
  }

  const blogs = await timedFetch(`${BASE_URL}/api/blogs`);
  if (!blogs.ok) {
    record('Public Blogs API (/api/blogs)', 'FAIL', `Request failed: ${blogs.error}`, blogs.latencyMs);
  } else {
    try {
      const data = JSON.parse(blogs.text);
      if (blogs.res.status !== 200 || !data?.ok || !Array.isArray(data.posts)) {
        record('Public Blogs API (/api/blogs)', 'FAIL', `Unexpected payload or HTTP ${blogs.res.status}`, blogs.latencyMs);
      } else {
        const imageUrls = data.posts
          .map((p) => p?.featured_image_url)
          .filter((u) => typeof u === 'string' && u.length > 0)
          .slice(0, 5);

        let brokenImages = 0;
        for (const imgUrl of imageUrls) {
          const target = imgUrl.startsWith('/') ? `${BASE_URL}${imgUrl}` : imgUrl;
          const imgCheck = await timedFetch(target, { readBody: false });
          if (!imgCheck.ok || imgCheck.res.status >= 400) {
            brokenImages++;
          }
        }

        if (brokenImages > 0) {
          record(
            'Public Blogs API (/api/blogs)',
            'WARN',
            `${data.posts.length} posts returned, ${brokenImages}/${imageUrls.length} featured image(s) failed check`,
            blogs.latencyMs
          );
        } else {
          record(
            'Public Blogs API (/api/blogs)',
            'PASS',
            `${data.posts.length} published post(s) loaded; ${imageUrls.length} featured image(s) verified`,
            blogs.latencyMs
          );
        }
      }
    } catch {
      record('Public Blogs API (/api/blogs)', 'FAIL', 'Invalid JSON from /api/blogs', blogs.latencyMs);
    }
  }
}

async function checkCriticalRoutesAndSeo() {
  const expectedOkRoutes = [
    '/programs',
    '/programs/mba',
    '/career-services',
    '/scholarships',
    '/about-us',
    '/contact-us',
    '/blogs/',
  ];

  const failedRoutes = [];
  for (const route of expectedOkRoutes) {
    const r = await timedFetch(`${BASE_URL}${route}`);
    if (!r.ok || r.res.status !== 200) {
      failedRoutes.push(`${route} (${r.ok ? r.res.status : r.error})`);
    }
  }
  if (failedRoutes.length > 0) {
    record('Critical App Routes', 'FAIL', `Failed routes: ${failedRoutes.join(', ')}`);
  } else {
    record('Critical App Routes', 'PASS', `All ${expectedOkRoutes.length} key routes returned HTTP 200`);
  }

  const robots = await timedFetch(`${BASE_URL}/robots.txt`);
  const rss = await timedFetch(`${BASE_URL}/rss.xml`);
  const sitemap = await timedFetch(`${BASE_URL}/sitemap.xml`);

  if (!robots.ok || robots.res.status !== 200 || !/Sitemap:/i.test(robots.text)) {
    record('Robots & Feeds', 'FAIL', `robots.txt invalid or HTTP ${robots.ok ? robots.res.status : robots.error}`);
  } else if (!rss.ok || rss.res.status !== 200 || !/<rss\b/i.test(rss.text)) {
    record('Robots & Feeds', 'FAIL', `rss.xml invalid or HTTP ${rss.ok ? rss.res.status : rss.error}`);
  } else if (!sitemap.ok || sitemap.res.status !== 200 || !/<urlset\b/i.test(sitemap.text)) {
    record('Robots & Feeds', 'FAIL', `sitemap.xml invalid or HTTP ${sitemap.ok ? sitemap.res.status : sitemap.error}`);
  } else {
    const locs = Array.from(sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/gi))
      .map((m) => {
        try {
          const u = new URL(m[1].trim());
          return `${BASE_URL}${u.pathname}${u.search}`;
        } catch {
          return '';
        }
      })
      .filter(Boolean)
      .slice(0, 25);

    const brokenLocs = [];
    for (const loc of locs) {
      const check = await timedFetch(loc, { readBody: false, redirect: 'manual' });
      if (!check.ok || check.res.status >= 400) {
        brokenLocs.push(`${new URL(loc).pathname} (${check.ok ? check.res.status : check.error})`);
      }
    }

    if (brokenLocs.length > 0) {
      record('Sitemap & Technical SEO', 'FAIL', `Broken sitemap URLs: ${brokenLocs.join(', ')}`);
    } else {
      record('Sitemap & Technical SEO', 'PASS', `robots.txt, rss.xml & sitemap.xml healthy (${locs.length} sampled URLs checked)`);
    }
  }

  const probe404 = await timedFetch(`${BASE_URL}/non-existent-health-probe-404`);
  if (!probe404.ok || probe404.res.status !== 404) {
    record('404 Error Handling', 'FAIL', `Expected HTTP 404 for unknown route, got ${probe404.ok ? probe404.res.status : probe404.error}`);
  } else {
    record('404 Error Handling', 'PASS', 'Unknown route returns real HTTP 404 (no soft-404)', probe404.latencyMs);
  }
}

async function checkTlsCertificate() {
  if (!IS_HTTPS) {
    record('SSL/TLS Certificate', 'WARN', `Skipped for non-HTTPS target (${BASE_URL})`);
    return;
  }

  const checkResult = await new Promise((resolve) => {
    const port = parsedBase.port ? Number(parsedBase.port) : 443;
    const socket = tls.connect(
      {
        host: parsedBase.hostname,
        port,
        servername: parsedBase.hostname,
        rejectUnauthorized: true,
      },
      () => {
        const cert = socket.getPeerCertificate();
        const authorized = socket.authorized;
        socket.end();
        if (!cert || !cert.valid_to) {
          resolve({ status: 'FAIL', detail: 'No peer TLS certificate returned' });
          return;
        }
        const expiresMs = Date.parse(cert.valid_to);
        const daysLeft = Math.floor((expiresMs - Date.now()) / (1000 * 60 * 60 * 24));
        if (!authorized) {
          resolve({ status: 'FAIL', detail: 'TLS certificate not trusted by root store' });
        } else if (daysLeft < 7) {
          resolve({ status: 'FAIL', detail: `Certificate expires in ${daysLeft} day(s) (${cert.valid_to})` });
        } else if (daysLeft < 21) {
          resolve({ status: 'WARN', detail: `Certificate expires soon: ${daysLeft} day(s) left (${cert.valid_to})` });
        } else {
          resolve({ status: 'PASS', detail: `Valid TLS cert (${daysLeft} day(s) remaining, issuer: ${cert.issuer?.O || 'CA'})` });
        }
      }
    );
    socket.setTimeout(8000, () => {
      socket.destroy();
      resolve({ status: 'FAIL', detail: 'TLS handshake timed out after 8s' });
    });
    socket.on('error', (err) => {
      resolve({ status: 'FAIL', detail: `TLS error: ${err.message}` });
    });
  });

  record('SSL/TLS Certificate', checkResult.status, checkResult.detail);
}

async function main() {
  const timestampUtc = new Date().toISOString();
  const timestampIst = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date());

  await checkHomepageAndHeaders();
  await checkApiAndDatabase();
  await checkCriticalRoutesAndSeo();
  await checkTlsCertificate();

  const failures = results.filter((r) => r.status === 'FAIL').length;
  const warnings = results.filter((r) => r.status === 'WARN').length;

  const lines = [
    `# Daily Website Health Report`,
    ``,
    `- **Target URL**: \`${BASE_URL}\``,
    `- **Run Time (IST)**: ${timestampIst} IST (\`${timestampUtc}\`)`,
    `- **Summary**: ${results.length - failures - warnings} passed, ${warnings} warning(s), ${failures} failure(s)`,
    ``,
    `| Check | Status | Latency | Details |`,
    `|---|---|---|---|`,
    ...results.map(
      (r) =>
        `| ${r.name} | **${r.status}** | ${typeof r.latencyMs === 'number' ? `${r.latencyMs}ms` : '-'} | ${r.detail} |`
    ),
  ];

  const markdown = lines.join('\n') + '\n';
  console.log(markdown);

  const summaryPath = process.env.MONITOR_SUMMARY_PATH?.trim();
  if (summaryPath) {
    fs.writeFileSync(summaryPath, markdown, 'utf8');
  }

  if (failures > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Monitor execution failed:', err);
  process.exitCode = 1;
});
