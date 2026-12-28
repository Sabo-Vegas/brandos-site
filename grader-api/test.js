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
  assert.equal(grade.data.keyword, "example");
  assert.equal(typeof grade.data.detected?.city, "string");
  assert.equal(typeof grade.data.detected?.service, "string");
  const serialized = JSON.stringify(grade.data);
  assert.equal(serialized.includes("Quota exceeded"), false);
  assert.equal(serialized.includes("pagespeedonline.googleapis.com"), false);

  const auto = await request("POST", "/api/grade", {
    origin: LIVE_ORIGIN,
    body: { url: "https://example.com" },
  });
  assert.equal(auto.status, 200);
  assert.equal(auto.data.ok, true);
  assert.equal(auto.data.detected.city, "Not clearly detected on homepage");
  assert.equal(auto.data.detected.service, "Not clearly detected on homepage");
});

test("detects city and service from homepage schema, title, and address", () => {
  const { detectHomepage } = require("./detect");
  const html = `<!doctype html>
    <html>
      <head>
        <title>Las Vegas Party Bus Rental | From $190/hr | Your Vegas Party Bus</title>
        <meta name="description" content="Party bus rental in Las Vegas from $190/hr.">
        <script type="application/ld+json">
          {"@type":"LocalBusiness","name":"Your Vegas Party Bus","address":{"@type":"PostalAddress","addressLocality":"Las Vegas","addressRegion":"NV","postalCode":"89123"}}
        </script>
      </head>
      <body>
        <h1>Las Vegas Party Bus Rental</h1>
        <p>8275 S Eastern Ave Ste. 200-814, Las Vegas, NV 89123</p>
        <a href="tel:7026056028">702-605-6028</a>
      </body>
    </html>`;
  const detected = detectHomepage({ html, pageUrl: "https://www.yourvegaspartybus.com/" });
  assert.match(detected.city, /Las Vegas/);
  assert.match(detected.service, /Party Bus/i);
  assert.equal(detected.cityDetected, true);
  assert.equal(detected.serviceDetected, true);
  assert.match(detected.inferredKeyword, /Las Vegas/i);
  assert.match(detected.inferredKeyword, /Party Bus/i);
});

test("does not invent a city or service for a generic homepage", () => {
  const { detectHomepage } = require("./detect");
  const detected = detectHomepage({
    html: "<html><head><title>Example Domain</title></head><body><h1>Example Domain</h1><p>This domain is for use in illustrative examples.</p></body></html>",
    pageUrl: "https://example.com/",
  });
  assert.equal(detected.city, "Not clearly detected on homepage");
  assert.equal(detected.service, "Not clearly detected on homepage");
  assert.equal(detected.cityDetected, false);
  assert.equal(detected.serviceDetected, false);
});
