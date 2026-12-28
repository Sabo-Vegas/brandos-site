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

test("rejects fake emails, disposable domains, and fake phone numbers", () => {
  const {
    EMAIL_ERROR,
    PHONE_ERROR,
    validateEmailFormat,
    validatePhone,
  } = require("./validate");

  for (const email of [
    "not-an-email",
    "user@",
    "user@localhost",
    "user@example.com",
    "user@test.com",
    "user@asdf.com",
    "user@fake.com",
    "user@mailinator.com",
    "user@guerrillamail.com",
    "user@tempmail.com",
    "user@10minutemail.com",
    "user@yopmail.com",
    "user@trashmail.com",
    "user@sharklasers.com",
    "user@throwawaymail.com",
    "user@inbox.mailinator.com",
  ]) {
    const result = validateEmailFormat(email);
    assert.equal(result.ok, false, email);
    assert.equal(result.error, EMAIL_ERROR);
  }

  assert.equal(validateEmailFormat("alex@gmail.com").ok, true);
  assert.equal(validateEmailFormat("Alex.Lead+scan@company.co").ok, true);

  for (const phone of [
    "111-111-1111",
    "000-000-0000",
    "123-456-7890",
    "012-345-6789",
    "(702) 555-0123",
    "555-0100",
    "12345",
    "abcdefghij",
  ]) {
    const result = validatePhone(phone);
    assert.equal(result.ok, false, phone);
    assert.equal(result.error, PHONE_ERROR);
  }

  assert.equal(validatePhone("(702) 908-3454").ok, true);
  assert.equal(validatePhone("+1 702 908 3454").ok, true);
  assert.equal(validatePhone("+44 20 7946 0958").ok, true);
});

test("rejects email domains with no MX records", async () => {
  require("./test-mx-stub");
  const { EMAIL_ERROR, validateEmailForDelivery } = require("./validate");
  const missing = await validateEmailForDelivery("owner@no-mx-brandos-grader.invalid");
  assert.equal(missing.ok, false);
  assert.equal(missing.error, EMAIL_ERROR);

  const real = await validateEmailForDelivery("owner@gmail.com");
  assert.equal(real.ok, true);
  assert.equal(real.email, "owner@gmail.com");
});

test("send-report emails the visitor and lead alert through SendGrid", async () => {
  const { sendGraderReport } = require("./mail");
  const previousKey = process.env.SENDGRID_API_KEY;
  process.env.SENDGRID_API_KEY = "test-sendgrid-key";
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url: String(url), body: options && options.body ? JSON.parse(options.body) : null });
    if (String(url).includes("api.sendgrid.com")) {
      return { ok: true, status: 202 };
    }
    return { ok: true, status: 200 };
  };

  try {
    const result = await sendGraderReport(
      {
        contact: {
          name: "Alex Rivera",
          phone: "(702) 908-3454",
          email: "alex@brandos-test.com",
        },
        report: {
          url: "https://example.com",
          finalUrl: "https://example.com/",
          letterGrade: "C",
          overallScore: 72,
          detected: { city: "Las Vegas", service: "Party Bus Rental" },
          categories: {
            speed: { label: "Speed & Mobile", score: 61, summary: "Mobile needs work" },
            seo: { label: "SEO & Google Visibility", score: 74, summary: "Title is present" },
            links: { label: "Broken Links & Images", score: 80, summary: "1 broken link" },
            conversion: { label: "Conversion & Tracking", score: 55, summary: "No click-to-call" },
          },
          topIssues: [
            {
              id: "tel-link",
              title: "Clickable phone number",
              detail: "No clickable tel: phone link was found.",
              fix: "Add a tap-to-call tel: link in the header and footer.",
            },
          ],
          fixChecklist: [
            {
              id: "tel-link",
              title: "Clickable phone number",
              passed: false,
              detail: "No clickable tel: phone link was found.",
              fix: "Add a tap-to-call tel: link in the header and footer.",
            },
          ],
        },
      },
      fetchImpl,
    );
    assert.equal(result.ok, true);
    const sendgridCalls = calls.filter((call) => call.url.includes("api.sendgrid.com"));
    assert.equal(sendgridCalls.length, 2);
    assert.equal(sendgridCalls[0].body.personalizations[0].to[0].email, "alex@brandos-test.com");
    assert.match(sendgridCalls[0].body.subject, /Fix-It Action Plan/);
    assert.match(sendgridCalls[0].body.content[1].value, /Party Bus Rental/);
    assert.match(sendgridCalls[0].body.content[1].value, /Clickable phone number/);
    assert.match(sendgridCalls[0].body.content[1].value, /See Founding Client Pricing \(\$199\/mo\)/);
    assert.match(sendgridCalls[0].body.content[1].value, /https:\/\/brandos\.webandappbuilders\.com\/#pricing/);
    assert.match(sendgridCalls[0].body.content[0].value, /See Founding Client Pricing \(\$199\/mo\)/);
    assert.equal(sendgridCalls[1].body.personalizations[0].to[0].email, "webandappbuildersvegas@gmail.com");
    assert.match(sendgridCalls[1].body.subject, /New BrandOS Website Grader Lead/);
  } finally {
    if (previousKey == null) delete process.env.SENDGRID_API_KEY;
    else process.env.SENDGRID_API_KEY = previousKey;
  }
});

test("send-report returns a JSON error when SendGrid is missing or rejects the message", async () => {
  const { sendGraderReport } = require("./mail");
  const previousKey = process.env.SENDGRID_API_KEY;
  delete process.env.SENDGRID_API_KEY;
  await assert.rejects(
    () =>
      sendGraderReport({
        contact: { name: "Alex Rivera", phone: "(702) 908-3454", email: "alex@gmail.com" },
        report: { url: "https://example.com", letterGrade: "B", overallScore: 84 },
      }),
    /Email delivery is not configured/,
  );

  process.env.SENDGRID_API_KEY = "bad-key";
  await assert.rejects(
    () =>
      sendGraderReport(
        {
          contact: { name: "Alex Rivera", phone: "(702) 908-3454", email: "alex@gmail.com" },
          report: { url: "https://example.com", letterGrade: "B", overallScore: 84 },
        },
        async () => ({ ok: false, status: 401 }),
      ),
    /We could not email your report/,
  );
  if (previousKey == null) delete process.env.SENDGRID_API_KEY;
  else process.env.SENDGRID_API_KEY = previousKey;
});

test("POST /api/send-report validates contact details and never pretends a report was emailed", async (t) => {
  const child = spawn(process.execPath, ["--require", "./test-mx-stub.js", "server.js"], {
    cwd: ROOT,
    env: { ...process.env, PORT: "18788", SENDGRID_API_KEY: "" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  t.after(() => {
    if (child.exitCode == null) child.kill("SIGTERM");
  });

  const started = Date.now();
  while (Date.now() - started < 8_000) {
    if (child.exitCode != null) {
      throw new Error(`grader API exited early with code ${child.exitCode}`);
    }
    try {
      const health = await new Promise((resolve, reject) => {
        const req = http.request("http://127.0.0.1:18788/health", { method: "GET" }, (res) => {
          const chunks = [];
          res.on("data", (chunk) => chunks.push(chunk));
          res.on("end", () => resolve({ status: res.statusCode }));
        });
        req.on("error", reject);
        req.end();
      });
      if (health.status === 200) break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  function post(body, origin = LIVE_ORIGIN) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify(body);
      const req = http.request(
        "http://127.0.0.1:18788/api/send-report",
        {
          method: "POST",
          headers: {
            Origin: origin,
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(payload),
          },
        },
        (res) => {
          const chunks = [];
          res.on("data", (chunk) => chunks.push(chunk));
          res.on("end", () => {
            resolve({
              status: res.statusCode,
              headers: res.headers,
              data: JSON.parse(Buffer.concat(chunks).toString("utf8")),
            });
          });
        },
      );
      req.on("error", reject);
      req.write(payload);
      req.end();
    });
  }

  const preflight = await new Promise((resolve, reject) => {
    const req = http.request(
      "http://127.0.0.1:18788/api/send-report",
      { method: "OPTIONS", headers: { Origin: LIVE_ORIGIN } },
      (res) => {
        res.resume();
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers }));
      },
    );
    req.on("error", reject);
    req.end();
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers["access-control-allow-origin"], LIVE_ORIGIN);

  const fakeEmail = await post({
    name: "Alex Rivera",
    phone: "(702) 908-3454",
    email: "alex@mailinator.com",
    report: { url: "https://example.com", letterGrade: "C", overallScore: 70 },
  });
  assert.equal(fakeEmail.status, 400);
  assert.equal(fakeEmail.data.ok, false);
  assert.equal(fakeEmail.data.error, "Please enter a real email address so we can send your report.");

  const fakePhone = await post({
    name: "Alex Rivera",
    phone: "123-456-7890",
    email: "alex@gmail.com",
    report: { url: "https://example.com", letterGrade: "C", overallScore: 70 },
  });
  assert.equal(fakePhone.status, 400);
  assert.equal(fakePhone.data.error, "Please enter a valid phone number.");

  const missingKey = await post({
    name: "Alex Rivera",
    phone: "(702) 908-3454",
    email: "alex@gmail.com",
    report: { url: "https://example.com", letterGrade: "C", overallScore: 70 },
  });
  assert.equal(missingKey.status, 503);
  assert.equal(missingKey.data.ok, false);
  assert.equal(missingKey.headers["access-control-allow-origin"], LIVE_ORIGIN);
  assert.match(missingKey.data.error, /not configured|could not email/i);
});

test("Step 1 scan alert emails Sabo without blocking or throwing on failure", async () => {
  const { sendStep1ScanAlert, notifyStep1Scan, shouldSkipStep1Alert } = require("./mail");
  const previousKey = process.env.SENDGRID_API_KEY;
  const previousLeadTo = process.env.LEAD_TO_EMAIL;
  process.env.SENDGRID_API_KEY = "test-sendgrid-key";
  process.env.LEAD_TO_EMAIL = "webandappbuildersvegas@gmail.com";

  const report = {
    url: "https://yourvegaspartybus.com",
    finalUrl: "https://yourvegaspartybus.com/",
    letterGrade: "C",
    overallScore: 73,
    scannedAt: "2026-12-28T07:00:00.000Z",
    detected: { city: "Las Vegas", service: "Party Bus Rental" },
    categories: {
      speed: { label: "Speed & Mobile", score: 61, summary: "Mobile needs work" },
      seo: { label: "SEO & Google Visibility", score: 74, summary: "Title is present" },
      links: { label: "Broken Links & Images", score: 80, summary: "1 broken link" },
      conversion: { label: "Conversion & Tracking", score: 55, summary: "No click-to-call" },
    },
  };

  try {
    assert.equal(shouldSkipStep1Alert("https://example.com"), true);
    assert.equal(shouldSkipStep1Alert("https://yourvegaspartybus.com/"), false);

    const skipped = await sendStep1ScanAlert({ ...report, url: "https://example.com", finalUrl: "https://example.com/" });
    assert.equal(skipped.skipped, true);

    const calls = [];
    const fetchImpl = async (url, options) => {
      calls.push({ url: String(url), body: options && options.body ? JSON.parse(options.body) : null });
      return { ok: true, status: 202 };
    };
    const sent = await sendStep1ScanAlert(report, fetchImpl);
    assert.equal(sent.ok, true);
    assert.equal(sent.skipped, false);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].body.personalizations[0].to[0].email, "webandappbuildersvegas@gmail.com");
    assert.equal(calls[0].body.subject, "New Website Grader Scan (Step 1)");
    assert.match(calls[0].body.content[0].value, /yourvegaspartybus\.com/);
    assert.match(calls[0].body.content[0].value, /C · 73\/100/);
    assert.match(calls[0].body.content[0].value, /Las Vegas/);
    assert.match(calls[0].body.content[0].value, /Party Bus Rental/);
    assert.match(calls[0].body.content[0].value, /Speed & Mobile: 61\/100/);
    assert.match(calls[0].body.content[0].value, /SEO & Google Visibility: 74\/100/);
    assert.match(calls[0].body.content[0].value, /Broken Links & Images: 80\/100/);
    assert.match(calls[0].body.content[0].value, /Conversion & Tracking: 55\/100/);
    assert.match(calls[0].body.content[0].value, /2026-12-28T07:00:00.000Z/);

    await assert.rejects(() => sendStep1ScanAlert(report, async () => ({ ok: false, status: 401 })));

    const errors = [];
    const originalError = console.error;
    console.error = (...args) => {
      errors.push(args.join(" "));
    };
    try {
      const failed = await notifyStep1Scan(report, async () => ({ ok: false, status: 500 }));
      assert.equal(failed.ok, false);
      assert.equal(errors.some((line) => /Step 1 scan alert failed/.test(line)), true);
    } finally {
      console.error = originalError;
    }
  } finally {
    if (previousKey == null) delete process.env.SENDGRID_API_KEY;
    else process.env.SENDGRID_API_KEY = previousKey;
    if (previousLeadTo == null) delete process.env.LEAD_TO_EMAIL;
    else process.env.LEAD_TO_EMAIL = previousLeadTo;
  }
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
