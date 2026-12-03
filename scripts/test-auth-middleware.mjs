#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { onRequest, _internal } from "../functions/_middleware.js";

const ROOT = process.cwd();
const ENV = { HUB_PASSWORD: "demo-test-password", HUB_SESSION_SECRET: "test-signing-secret-32-chars-minimum" };

function makeContext(urlStr, { method = "GET", headers = {}, body = null } = {}) {
  const req = new Request(urlStr, { method, headers, body });
  const next = async () => {
    const pathname = new URL(urlStr).pathname;
    const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const filePath = path.join(ROOT, rel);
    if (!fs.existsSync(filePath)) return new Response("Not Found", { status: 404 });
    return new Response(fs.readFileSync(filePath), { status: 200 });
  };
  return { request: req, env: ENV, next };
}

async function run() {
  _internal.attemptsByIp.clear();

  // 1. Unauthenticated HTML request -> 401 login page (does NOT leak Hub content)
  const r1 = await onRequest(makeContext("https://hub.example.pages.dev/", { headers: { Accept: "text/html" } }));
  assert.equal(r1.status, 401);
  const r1Body = await r1.text();
  assert.match(r1Body, /Acceso protegido/);
  assert.doesNotMatch(r1Body, /deliverables-grid/);

  // 2. Unauthenticated request to deliverable JS -> 401 plain text (does NOT leak app.js)
  const appJsPath = "/deliverables/2026-12-02-escenarios-subida-produccion/js/app.js";
  const r2 = await onRequest(makeContext(`https://hub.example.pages.dev${appJsPath}`));
  assert.equal(r2.status, 401);
  const r2Body = await r2.text();
  assert.equal(r2Body, "Unauthorized");
  assert.doesNotMatch(r2Body, /MCP Databricks/);

  // 3. Unauthenticated request to deliverable HTML -> 401 login page (does NOT leak deliverable HTML)
  const r3 = await onRequest(
    makeContext("https://hub.example.pages.dev/deliverables/2026-12-02-escenarios-subida-produccion/index.html", {
      headers: { Accept: "text/html" }
    })
  );
  assert.equal(r3.status, 401);
  assert.doesNotMatch(await r3.text(), /Escenarios de Subida a Producción/);

  // 4. Rate limit after 5 failed attempts from same IP -> 6th attempt returns 429
  for (let i = 0; i < 5; i += 1) {
    const fd = new URLSearchParams({ password: "0000", next: "/" });
    const bad = await onRequest(
      makeContext("https://hub.example.pages.dev/__auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "CF-Connecting-IP": "203.0.113.10" },
        body: fd.toString()
      })
    );
    assert.equal(bad.status, 401);
  }
  const blocked = await onRequest(
    makeContext("https://hub.example.pages.dev/__auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "CF-Connecting-IP": "203.0.113.10" },
      body: new URLSearchParams({ password: ENV.HUB_PASSWORD, next: "/" }).toString()
    })
  );
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("Retry-After")) > 0);

  // 5. Valid login from a clean IP -> 302 + HttpOnly Secure SameSite=Lax cookie
  const loginOk = await onRequest(
    makeContext("https://hub.example.pages.dev/__auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "CF-Connecting-IP": "203.0.113.20" },
      body: new URLSearchParams({ password: ENV.HUB_PASSWORD, next: "/" }).toString()
    })
  );
  assert.equal(loginOk.status, 302);
  assert.equal(loginOk.headers.get("Location"), "/");
  const setCookie = loginOk.headers.get("Set-Cookie") || "";
  assert.match(setCookie, /hub_session=/);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /Secure/);
  assert.match(setCookie, /SameSite=Lax/);
  const cookiePair = setCookie.split(";")[0];

  // 6. Authenticated requests to / and deliverable app.js succeed (200)
  const authedHub = await onRequest(
    makeContext("https://hub.example.pages.dev/", { headers: { Cookie: cookiePair, Accept: "text/html" } })
  );
  assert.equal(authedHub.status, 200);
  assert.match(await authedHub.text(), /Hub de Entregables/);

  const authedJs = await onRequest(
    makeContext(`https://hub.example.pages.dev${appJsPath}`, { headers: { Cookie: cookiePair } })
  );
  assert.equal(authedJs.status, 200);
  assert.match(await authedJs.text(), /MCP Databricks/);

  // 7. Tampered cookie is rejected (401)
  const tampered = await onRequest(
    makeContext(`https://hub.example.pages.dev${appJsPath}`, {
      headers: { Cookie: `${cookiePair}tampered` }
    })
  );
  assert.equal(tampered.status, 401);

  // 8. Logout clears cookie and redirects to login
  const logout = await onRequest(
    makeContext("https://hub.example.pages.dev/__auth/logout", { headers: { Cookie: cookiePair } })
  );
  assert.equal(logout.status, 302);
  assert.equal(logout.headers.get("Location"), "/__auth/login");
  assert.match(logout.headers.get("Set-Cookie") || "", /Max-Age=0/);

  console.log("OK: todas las pruebas de autenticación servidor (401, rate-limit 429, HttpOnly cookie, 200, tamper, logout) pasaron.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
