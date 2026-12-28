"use strict";

const { spawn } = require("node:child_process");
const http = require("node:http");
const test = require("node:test");
const assert = require("node:assert/strict");

const ROOT = __dirname;
const PORT = 18787;
const BASE = `http://127.0.0.1:${PORT}`;
const LIVE_ORIGIN = "https://brandos.webandappbuilders.com";

function request(method, pathname, { origin, body } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : "";
    const req = http.request(
      `${BASE}${pathname}`,
      {
        method,
        headers: {
          ...(origin ? { Origin: origin } : {}),
          ...(payload
            ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) }
            : {}),
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let data = null;
          try {
            data = raw ? JSON.parse(raw) : null;
          } catch {
            data = raw;
          }
          resolve({ status: res.statusCode, headers: res.headers, data });
        });
      },
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForHealth(child) {
  const started = Date.now();
  while (Date.now() - started < 8_000) {
    if (child.exitCode != null) {
      throw new Error(`grader API exited early with code ${child.exitCode}`);
    }
    try {
      const result = await request("GET", "/health");
      if (result.status === 200 && result.data?.ok) return;
    } catch {
      // Server is still booting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("grader API did not become healthy");
}

test("grader API allows the live site origin and still grades when PageSpeed is quota-limited", async (t) => {
  const child = spawn(process.execPath, ["server.js"], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), PAGESPEED_API_KEY: "" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  t.after(() => {
    if (child.exitCode == null) child.kill("SIGTERM");
  });

  await waitForHealth(child);

  const preflight = await request("OPTIONS", "/api/grade", { origin: LIVE_ORIGIN });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers["access-control-allow-origin"], LIVE_ORIGIN);

  const blocked = await request("OPTIONS", "/api/grade", { origin: "https://evil.example" });
  assert.equal(blocked.headers["access-control-allow-origin"], undefined);

  const grade = await request("POST", "/api/grade", {
    origin: LIVE_ORIGIN,
    body: { url: "https://example.com", keyword: "example" },
  });
  assert.equal(grade.status, 200);
  assert.equal(grade.headers["access-control-allow-origin"], LIVE_ORIGIN);
  assert.equal(grade.data.ok, true);
  assert.equal(grade.data.source, "grader-api");
  assert.equal(typeof grade.data.letterGrade, "string");
  assert.equal(typeof grade.data.overallScore, "number");
  assert.ok(grade.data.categories?.speed);
  assert.ok(grade.data.categories?.seo);
  assert.ok(grade.data.categories?.links);
  assert.ok(grade.data.categories?.conversion);
  const serialized = JSON.stringify(grade.data);
  assert.equal(serialized.includes("Quota exceeded"), false);
  assert.equal(serialized.includes("pagespeedonline.googleapis.com"), false);
});
