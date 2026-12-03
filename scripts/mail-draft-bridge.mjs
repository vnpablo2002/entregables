#!/usr/bin/env node
import http from "node:http";
import { spawn } from "node:child_process";

const PORT = Number(process.env.DRAFT_BRIDGE_PORT || 3847);
const HOST = "127.0.0.1";

function openOutlookDraft({ to = "", cc = "", subject = "", html = "" }) {
  return new Promise((resolve, reject) => {
    const payloadB64 = Buffer.from(JSON.stringify({ to, cc, subject, html }), "utf8").toString("base64");
    const psScript = `
$ErrorActionPreference = 'Stop'
$json = [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($env:DK_DRAFT_B64))
$data = $json | ConvertFrom-Json
$outlook = New-Object -ComObject Outlook.Application
$mail = $outlook.CreateItem(0)
if ($data.to) { $mail.To = [string]$data.to }
if ($data.cc) { $mail.CC = [string]$data.cc }
if ($data.subject) { $mail.Subject = [string]$data.subject }
$mail.Display($false)
$existing = [string]$mail.HTMLBody
$snippet = [string]$data.html
if ($existing -match '(?is)<body[^>]*>') {
  $m = [regex]::Match($existing, '(?is)<body[^>]*>')
  $idx = $m.Index + $m.Length
  $mail.HTMLBody = $existing.Insert($idx, $snippet)
} else {
  $mail.HTMLBody = $snippet + $existing
}
$hasSignature = ($existing.Length -gt 0)
Write-Output ("OK:" + $hasSignature)
`.trim();

    const child = spawn("powershell", ["-NoProfile", "-NonInteractive", "-Command", psScript], {
      env: { ...process.env, DK_DRAFT_B64: payloadB64 },
      windowsHide: true
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("close", (code) => {
      if (code === 0 && stdout.includes("OK:")) {
        resolve({ ok: true, preservedSignature: stdout.includes("OK:True") });
      } else {
        reject(new Error(stderr.trim() || stdout.trim() || `PowerShell exited with ${code}`));
      }
    });
  });
}

function setCors(res, origin) {
  res.setHeader("Access-Control-Allow-Origin", origin || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

const server = http.createServer(async (req, res) => {
  setCors(res, req.headers.origin);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true, bridge: "outlook-com", port: PORT }));
    return;
  }

  if (req.method === "POST" && req.url === "/draft") {
    let body = "";
    for await (const chunk of req) {
      body += chunk.toString("utf8");
      if (body.length > 2 * 1024 * 1024) {
        res.writeHead(413, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: "Payload too large" }));
        return;
      }
    }
    try {
      const payload = JSON.parse(body || "{}");
      const result = await openOutlookDraft(payload);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(result));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ ok: false, error: "Not found" }));
});

server.listen(PORT, HOST, () => {
  console.log(`Outlook Draft Bridge escuchando en http://${HOST}:${PORT}`);
});
