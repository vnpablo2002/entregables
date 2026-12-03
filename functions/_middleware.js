/**
 * Cloudflare Pages Functions middleware: server-side authentication gate for the entire Hub
 * and all static assets (HTML, JS, CSS, JSON, OpenSpec files).
 *
 * Environment variables (set in Cloudflare Pages → Settings → Environment variables):
 *   HUB_PASSWORD       Required secret password configured in Cloudflare Pages.
 *   HUB_SESSION_SECRET Optional HMAC signing key (recommended; falls back to derived key from HUB_PASSWORD).
 */

const COOKIE_NAME = "hub_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_PATH = "/__auth/login";
const LOGOUT_PATH = "/__auth/logout";

// Allow only the minimal brand assets needed to render the Nter login page itself.
const PUBLIC_LOGIN_ASSETS = new Set([
  "/assets/styles/nter/nter-tokens.css",
  "/assets/styles/nter/nter-components.css",
  "/assets/styles/nter/logos/nter-color-on-light.svg",
  "/assets/styles/nter/logos/nter-symbol.svg"
]);

// Per-isolate in-memory rate-limit map (IP -> { count, resetAt }).
const attemptsByIp = new Map();

function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function checkRateLimit(ip, now = Date.now()) {
  const entry = attemptsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    attemptsByIp.delete(ip);
    return { blocked: false, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return { blocked: true, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { blocked: false, retryAfterSec: 0 };
}

function recordFailure(ip, now = Date.now()) {
  const entry = attemptsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailures(ip) {
  attemptsByIp.delete(ip);
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Bytes(text) {
  const data = new TextEncoder().encode(text);
  return new Uint8Array(await crypto.subtle.digest("SHA-256", data));
}

async function timingSafeEqualStr(a, b) {
  const [ha, hb] = await Promise.all([sha256Bytes(String(a ?? "")), sha256Bytes(String(b ?? ""))]);
  let diff = 0;
  for (let i = 0; i < ha.length; i += 1) {
    diff |= ha[i] ^ hb[i];
  }
  return diff === 0;
}

async function signPayload(payload, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toHex(sig);
}

async function createSessionToken(secret, nowSec = Math.floor(Date.now() / 1000)) {
  const exp = nowSec + SESSION_TTL_SECONDS;
  const payload = `v1.${exp}`;
  const sig = await signPayload(payload, secret);
  return `${payload}.${sig}`;
}

async function verifySessionToken(token, secret, nowSec = Math.floor(Date.now() / 1000)) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp <= nowSec) return false;
  const expectedSig = await signPayload(`${parts[0]}.${parts[1]}`, secret);
  return timingSafeEqualStr(parts[2], expectedSig);
}

function parseCookies(header) {
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) cookies[k] = decodeURIComponent(v);
  }
  return cookies;
}

function safeNextPath(nextVal) {
  if (!nextVal || typeof nextVal !== "string") return "/";
  if (!nextVal.startsWith("/") || nextVal.startsWith("//") || nextVal.startsWith("/__auth/")) {
    return "/";
  }
  return nextVal;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isSecureRequest(url) {
  return url.protocol === "https:";
}

function renderLoginHtml({ nextPath = "/", error = "", status = 401 }) {
  const alertHtml = error
    ? `<div class="nds-alert nds-alert--error" role="alert">${escapeHtml(error)}</div>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Acceso restringido · Hub de Entregables</title>
  <link rel="icon" type="image/svg+xml" href="/assets/styles/nter/logos/nter-symbol.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;700&family=Sora:wght@300;400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/styles/nter/nter-tokens.css">
  <link rel="stylesheet" href="/assets/styles/nter/nter-components.css">
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: var(--color-gray-50);
      padding: var(--spacing-xl);
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      background: var(--color-gray-white);
      border: 1px solid var(--color-gray-200);
      border-top: 4px solid var(--color-blue-normal);
      padding: var(--spacing-xxl);
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
    }
    .auth-card__logo img {
      height: 32px;
      width: auto;
      display: block;
    }
    .auth-card__title {
      font-family: var(--font-heading);
      font-size: var(--font-size-h2);
      font-weight: 300;
      line-height: 1.2;
      color: var(--color-gray-black);
      margin: 0;
    }
    .auth-card__text {
      font-size: var(--font-size-ui);
      color: var(--color-gray-500);
      margin: 0;
    }
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
    }
  </style>
</head>
<body>
  <main class="auth-card">
    <div class="auth-card__logo">
      <img src="/assets/styles/nter/logos/nter-color-on-light.svg" alt="Nter">
    </div>
    <div>
      <span class="nds-eyebrow">Acceso protegido</span>
      <h1 class="auth-card__title">Hub de Entregables</h1>
    </div>
    <p class="auth-card__text">Introduce la contraseña para acceder al catálogo y a los entregables.</p>
    ${alertHtml}
    <form class="auth-form" method="POST" action="${LOGIN_PATH}">
      <input type="hidden" name="next" value="${escapeHtml(nextPath)}">
      <div class="nds-field">
        <div class="nds-field__box">
          <label class="nds-field__label" for="hub-password">Contraseña</label>
          <input class="nds-field__input" id="hub-password" name="password" type="password" autocomplete="current-password" required autofocus>
        </div>
      </div>
      <button type="submit" class="nds-btn nds-btn--primary">
        Entrar al Hub
        <svg class="nds-icon nds-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
      </button>
    </form>
  </main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const password = env?.HUB_PASSWORD;

  if (!password) {
    return new Response("Configuración incompleta: falta la variable de entorno secreta HUB_PASSWORD.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }

  const signingSecret = env?.HUB_SESSION_SECRET || `hub-hmac::${password}`;
  const secureFlag = isSecureRequest(url) ? "; Secure" : "";

  if (url.pathname === LOGOUT_PATH) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: LOGIN_PATH,
        "Set-Cookie": `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`,
        "Cache-Control": "no-store"
      }
    });
  }

  if (PUBLIC_LOGIN_ASSETS.has(url.pathname)) {
    return next();
  }

  if (url.pathname === LOGIN_PATH) {
    if (request.method === "GET") {
      const nextPath = safeNextPath(url.searchParams.get("next"));
      return renderLoginHtml({ nextPath, status: 200 });
    }

    if (request.method === "POST") {
      const ip = getClientIp(request);
      const limit = checkRateLimit(ip);
      const form = await request.formData();
      const submitted = String(form.get("password") ?? "");
      const nextPath = safeNextPath(String(form.get("next") ?? "/"));

      if (limit.blocked) {
        const res = renderLoginHtml({
          nextPath,
          error: `Demasiados intentos fallidos. Espera ${limit.retryAfterSec} segundos antes de reintentar.`,
          status: 429
        });
        res.headers.set("Retry-After", String(limit.retryAfterSec));
        return res;
      }

      const valid = await timingSafeEqualStr(submitted, password);
      if (!valid) {
        recordFailure(ip);
        return renderLoginHtml({
          nextPath,
          error: "Contraseña incorrecta.",
          status: 401
        });
      }

      clearFailures(ip);
      const token = await createSessionToken(signingSecret);
      return new Response(null, {
        status: 302,
        headers: {
          Location: nextPath,
          "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`,
          "Cache-Control": "no-store"
        }
      });
    }

    return new Response("Method Not Allowed", { status: 405 });
  }

  const cookies = parseCookies(request.headers.get("Cookie"));
  const authenticated = await verifySessionToken(cookies[COOKIE_NAME], signingSecret);

  if (!authenticated) {
    const accept = request.headers.get("Accept") || "";
    const isHtmlNavigation =
      request.method === "GET" &&
      (accept.includes("text/html") || url.pathname === "/" || url.pathname.endsWith(".html"));

    if (isHtmlNavigation) {
      return renderLoginHtml({ nextPath: safeNextPath(url.pathname + url.search), status: 401 });
    }

    return new Response("Unauthorized", {
      status: 401,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow"
      }
    });
  }

  const response = await next();
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

// Exported for local unit/integration testing
export const _internal = { attemptsByIp, checkRateLimit, createSessionToken, verifySessionToken };
