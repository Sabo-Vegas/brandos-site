"use strict";

const BOOKING_URL =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ04kN8CTJ1Yw64qzONhrh4spRgyse7s09VeXoY1j4jrRZDX-HedvPFzg8-grNn-NyRYseMwi9ey";
const PRICING_URL = "https://brandos.webandappbuilders.com/#pricing";
const PRICING_CTA = "See Founding Client Pricing ($199/mo)";
const PHONE_DISPLAY = "(702) 908-3454";
const PHONE_TEL = "+17029083454";
const REPLY_TO = "webandappbuildersvegas@gmail.com";
const DEFAULT_FROM = "webandappbuildersvegas@gmail.com";
const DEFAULT_LEAD_TO = "webandappbuildersvegas@gmail.com";
const SENDGRID_URL = "https://api.sendgrid.com/v3/mail/send";
const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/6c51f79bf0b13022148cf99c0c5ca61a";
const SENDGRID_TIMEOUT_MS = 12_000;
const NOT_DETECTED = "Not clearly detected on homepage";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function asArray(value, limit) {
  return Array.isArray(value) ? value.slice(0, limit) : [];
}

function hostnameFromUrl(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return clip(url, 120) || "your website";
  }
}

function sanitizeIssue(issue) {
  if (!issue || typeof issue !== "object") return null;
  const title = clip(issue.title || issue.label, 180);
  if (!title) return null;
  return {
    id: clip(issue.id, 80),
    title,
    detail: clip(issue.detail, 600),
    fix: clip(issue.fix, 600),
    severity: clip(issue.severity, 20),
    passed: Boolean(issue.passed),
    category: clip(issue.category, 40),
  };
}

function sanitizeCategory(category, fallbackLabel) {
  const source = category && typeof category === "object" ? category : {};
  const score = typeof source.score === "number" && Number.isFinite(source.score) ? Math.round(source.score) : null;
  return {
    label: clip(source.label, 80) || fallbackLabel,
    score,
    summary: clip(source.summary, 240),
  };
}

function sanitizeReport(report) {
  if (!report || typeof report !== "object") {
    throw Object.assign(new Error("Send the scanned report with your details."), { status: 400 });
  }
  const url = clip(report.finalUrl || report.url, 500);
  if (!url) {
    throw Object.assign(new Error("Send the scanned report with your details."), { status: 400 });
  }
  const score = Number(report.overallScore ?? report.score);
  if (!Number.isFinite(score)) {
    throw Object.assign(new Error("Send the scanned report with your details."), { status: 400 });
  }
  const letterGrade = clip(report.letterGrade || report.grade, 2).toUpperCase() || "—";
  const detected = report.detected && typeof report.detected === "object" ? report.detected : {};
  const categories = report.categories && typeof report.categories === "object" ? report.categories : {};
  const topIssues = asArray(report.topIssues, 20).map(sanitizeIssue).filter(Boolean);
  const fixChecklist = asArray(report.fixChecklist || report.checks, 80).map(sanitizeIssue).filter(Boolean);
  return {
    url,
    domain: hostnameFromUrl(url),
    letterGrade,
    overallScore: Math.max(0, Math.min(100, Math.round(score))),
    city: clip(detected.city || report.detectedCity, 120) || NOT_DETECTED,
    service: clip(detected.service || report.detectedService || report.keyword, 120) || NOT_DETECTED,
    keyword: clip(detected.inferredKeyword || report.keyword, 160),
    categories: {
      speed: sanitizeCategory(categories.speed, "Speed & Mobile"),
      seo: sanitizeCategory(categories.seo, "SEO & Google Visibility"),
      links: sanitizeCategory(categories.links, "Broken Links & Images"),
      conversion: sanitizeCategory(categories.conversion, "Conversion & Tracking"),
    },
    topIssues,
    fixChecklist,
  };
}

function categoryRows(report) {
  return [report.categories.speed, report.categories.seo, report.categories.links, report.categories.conversion]
    .map(
      (category) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #f0e8df;font-weight:700;color:#141210;">${escapeHtml(category.label)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #f0e8df;text-align:right;font-weight:700;color:#ff5a1f;">${
            category.score == null ? "—" : `${category.score}/100`
          }</td>
        </tr>
        <tr>
          <td colspan="2" style="padding:0 12px 12px;border-bottom:1px solid #f0e8df;color:#57534e;font-size:14px;line-height:1.5;">${escapeHtml(
            category.summary || "Scored from this live scan.",
          )}</td>
        </tr>`,
    )
    .join("");
}

function issueBlocks(issues) {
  if (!issues.length) {
    return `<p style="margin:0;color:#57534e;line-height:1.6;">No major issues jumped out in this live scan. Keep the site fast, crawlable, and tracked.</p>`;
  }
  return issues
    .map(
      (issue, index) => `
        <div style="margin:0 0 12px;padding:14px 16px;border:1px solid #f0e8df;border-radius:16px;background:#fffbf7;">
          <p style="margin:0 0 6px;font-weight:700;color:#ff5a1f;">${index + 1}. ${escapeHtml(issue.title)}</p>
          <p style="margin:0;color:#57534e;line-height:1.6;">${escapeHtml(issue.detail || "This check needs attention.")}</p>
          ${issue.fix ? `<p style="margin:8px 0 0;color:#141210;font-weight:600;">Fix: ${escapeHtml(issue.fix)}</p>` : ""}
        </div>`,
    )
    .join("");
}

function planBlocks(items) {
  if (!items.length) {
    return `<p style="margin:0;color:#57534e;line-height:1.6;">Use the issues above as your starting checklist.</p>`;
  }
  return items
    .map((item) => {
      const status = item.passed ? "Passed" : "Fix this";
      const statusColor = item.passed ? "#10b981" : "#ff5a1f";
      return `
        <div style="margin:0 0 12px;padding:14px 16px;border:1px solid #f0e8df;border-radius:16px;background:#ffffff;">
          <p style="margin:0 0 6px;font-weight:700;color:#141210;">${escapeHtml(item.title)}
            <span style="display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:${
              item.passed ? "#ecfdf5" : "#fff1ea"
            };color:${statusColor};font-size:12px;">${status}</span>
          </p>
          <p style="margin:0;color:#57534e;line-height:1.6;">${escapeHtml(item.detail || "")}</p>
          ${!item.passed && item.fix ? `<p style="margin:8px 0 0;color:#141210;font-weight:600;">${escapeHtml(item.fix)}</p>` : ""}
        </div>`;
    })
    .join("");
}

function visitorEmail(contact, report) {
  const subject = `Your BrandOS Website Grader Report & Fix-It Action Plan for ${report.domain}`;
  const text = [
    `Hi ${contact.name},`,
    "",
    `Here is your BrandOS Website Grader Report & Fix-It Action Plan for ${report.url}.`,
    `Letter grade: ${report.letterGrade}`,
    `Score: ${report.overallScore}/100`,
    `Detected city: ${report.city}`,
    `Detected main service: ${report.service}`,
    "",
    "Category scores:",
    ...[report.categories.speed, report.categories.seo, report.categories.links, report.categories.conversion].map(
      (category) => `- ${category.label}: ${category.score == null ? "—" : `${category.score}/100`} · ${category.summary}`,
    ),
    "",
    "Top issues:",
    ...(report.topIssues.length
      ? report.topIssues.map((issue, index) => `${index + 1}. ${issue.title} — ${issue.detail}${issue.fix ? ` Fix: ${issue.fix}` : ""}`)
      : ["None listed"]),
    "",
    "Fix-It Action Plan:",
    ...(report.fixChecklist.length
      ? report.fixChecklist.map(
          (item) => `- [${item.passed ? "Passed" : "Fix this"}] ${item.title}: ${item.detail}${!item.passed && item.fix ? ` ${item.fix}` : ""}`,
        )
      : ["See the issues above."]),
    "",
    `Book a free 15-minute strategy call: ${BOOKING_URL}`,
    `${PRICING_CTA}: ${PRICING_URL}`,
    `Or call ${PHONE_DISPLAY}.`,
  ].join("\n");

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#fffbf7;color:#141210;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:640px;margin:0 auto;padding:24px 16px;">
      <p style="margin:0 0 8px;color:#ff5a1f;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">BrandOS Website Grader</p>
      <h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;">Website Grader Report &amp; Fix-It Action Plan</h1>
      <p style="margin:0 0 20px;color:#57534e;line-height:1.6;">Hi ${escapeHtml(contact.name)}, here is the full report for <strong>${escapeHtml(
        report.domain,
      )}</strong>.</p>
      <div style="padding:20px;border:1px solid #f0e8df;border-radius:24px;background:#ffffff;">
        <p style="margin:0;color:#57534e;font-size:14px;">Live grade for ${escapeHtml(report.url)}</p>
        <p style="margin:8px 0 0;font-size:42px;font-weight:700;color:#ff5a1f;">${escapeHtml(report.letterGrade)}
          <span style="font-size:22px;color:#141210;"> · ${report.overallScore}/100</span>
        </p>
        <p style="margin:12px 0 0;color:#57534e;line-height:1.6;">Detected city: <strong style="color:#141210;">${escapeHtml(
          report.city,
        )}</strong><br>Detected main service: <strong style="color:#141210;">${escapeHtml(report.service)}</strong></p>
      </div>
      <h2 style="margin:28px 0 12px;font-size:20px;">Category breakdown</h2>
      <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #f0e8df;border-radius:16px;overflow:hidden;">
        ${categoryRows(report)}
      </table>
      <h2 style="margin:28px 0 12px;font-size:20px;">Every specific issue found</h2>
      ${issueBlocks(report.topIssues)}
      <h2 style="margin:28px 0 12px;font-size:20px;">Prioritized Fix-It Action Plan</h2>
      ${planBlocks(report.fixChecklist)}
      <div style="margin-top:28px;padding:20px;border-radius:24px;background:#fff1ea;border:1px solid #ffd7c7;">
        <p style="margin:0 0 12px;font-weight:700;">Want BrandOS to fix this for you?</p>
        <p style="margin:0 0 16px;color:#57534e;line-height:1.6;">Book a free 15-minute strategy call, see founding client pricing, or call ${PHONE_DISPLAY}.</p>
        <a href="${BOOKING_URL}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border-radius:999px;background:#ff5a1f;color:#ffffff;text-decoration:none;font-weight:700;">Book a free 15-minute strategy call</a>
        <a href="${PRICING_URL}" style="display:inline-block;margin:0 0 8px;padding:12px 18px;border-radius:999px;background:#ffffff;border:1px solid #f0e8df;color:#141210;text-decoration:none;font-weight:700;">${PRICING_CTA}</a>
        <p style="margin:14px 0 0;"><a href="tel:${PHONE_TEL}" style="color:#ff5a1f;font-weight:700;text-decoration:none;">${PHONE_DISPLAY}</a></p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

const STEP1_SKIP_HOSTS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "localhost",
  "127.0.0.1",
  "::1",
]);

function shouldSkipStep1Alert(url) {
  const host = hostnameFromUrl(url).toLowerCase();
  if (STEP1_SKIP_HOSTS.has(host)) return true;
  return host.endsWith(".invalid") || host.endsWith(".test") || host.endsWith(".localhost") || host.endsWith(".example");
}

function categoryScoreLine(category) {
  return `${category.label}: ${category.score == null ? "—" : `${category.score}/100`}`;
}

function step1ScanEmail(report, scannedAt) {
  const timestamp = clip(scannedAt, 40) || new Date().toISOString();
  const subject = "New Website Grader Scan (Step 1)";
  const categories = [report.categories.speed, report.categories.seo, report.categories.links, report.categories.conversion];
  const text = [
    "New Website Grader Scan (Step 1)",
    "",
    `Scanned Website URL: ${report.url}`,
    `Letter Grade / Score: ${report.letterGrade} · ${report.overallScore}/100`,
    `Detected City / Location: ${report.city}`,
    `Detected Main Service / Keyword: ${report.service}`,
    ...categories.map((category) => categoryScoreLine(category)),
    `Timestamp: ${timestamp}`,
  ].join("\n");
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#fffbf7;color:#141210;font-family:Arial,Helvetica,sans-serif;">
    <h1 style="margin:0 0 16px;font-size:22px;">New Website Grader Scan (Step 1)</h1>
    <table style="width:100%;max-width:560px;border-collapse:collapse;background:#ffffff;border:1px solid #f0e8df;">
      ${[
        ["Scanned Website URL", report.url],
        ["Letter Grade / Score", `${report.letterGrade} · ${report.overallScore}/100`],
        ["Detected City / Location", report.city],
        ["Detected Main Service / Keyword", report.service],
        ...categories.map((category) => [category.label, category.score == null ? "—" : `${category.score}/100`]),
        ["Timestamp", timestamp],
      ]
        .map(
          ([label, value]) => `
            <tr>
              <td style="padding:10px 12px;border-bottom:1px solid #f0e8df;font-weight:700;width:220px;">${escapeHtml(label)}</td>
              <td style="padding:10px 12px;border-bottom:1px solid #f0e8df;">${escapeHtml(value)}</td>
            </tr>`,
        )
        .join("")}
    </table>
  </body>
</html>`;
  return { subject, text, html };
}

async function sendStep1ScanAlert(report, fetchImpl = fetch) {
  const url = report && typeof report === "object" ? report.finalUrl || report.url : "";
  if (!url || shouldSkipStep1Alert(url)) {
    return { ok: true, skipped: true };
  }
  if (!sendgridConfig().apiKey) {
    return { ok: true, skipped: true };
  }
  const sanitized = sanitizeReport(report);
  const email = step1ScanEmail(sanitized, report.scannedAt);
  const { leadToEmail } = sendgridConfig();
  await sendSendgridEmail(
    {
      to: leadToEmail,
      subject: email.subject,
      text: email.text,
      html: email.html,
      replyTo: REPLY_TO,
    },
    fetchImpl,
  );
  return { ok: true, skipped: false };
}

function notifyStep1Scan(report, fetchImpl = fetch) {
  return sendStep1ScanAlert(report, fetchImpl).catch((error) => {
    console.error("Step 1 scan alert failed:", error && error.message ? error.message : error);
    return { ok: false, skipped: false };
  });
}

function leadEmail(contact, report) {
  const subject = `New BrandOS Website Grader Lead — ${report.domain} (${report.letterGrade} / ${report.overallScore})`;
  const topIssues = report.topIssues.map((issue) => issue.title).join(" | ") || "None listed";
  const text = [
    "New BrandOS Website Grader lead",
    "",
    `Name: ${contact.name}`,
    `Phone: ${contact.phone}`,
    `Email: ${contact.email}`,
    `Website URL: ${report.url}`,
    `Grade / Score: ${report.letterGrade} / ${report.overallScore}`,
    `Detected City: ${report.city}`,
    `Detected Main Service: ${report.service}`,
    `Top Issues: ${topIssues}`,
  ].join("\n");
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#fffbf7;color:#141210;font-family:Arial,Helvetica,sans-serif;">
    <h1 style="margin:0 0 16px;font-size:22px;">New BrandOS Website Grader Lead</h1>
    <table style="width:100%;max-width:560px;border-collapse:collapse;background:#ffffff;border:1px solid #f0e8df;">
      ${[
        ["Name", contact.name],
        ["Phone", contact.phone],
        ["Email", contact.email],
        ["Website URL", report.url],
        ["Grade / Score", `${report.letterGrade} / ${report.overallScore}`],
        ["Detected City", report.city],
        ["Detected Main Service", report.service],
        ["Top Issues", topIssues],
      ]
        .map(
          ([label, value]) => `
            <tr>
              <td style="padding:10px 12px;border-bottom:1px solid #f0e8df;font-weight:700;width:180px;">${escapeHtml(label)}</td>
              <td style="padding:10px 12px;border-bottom:1px solid #f0e8df;">${escapeHtml(value)}</td>
            </tr>`,
        )
        .join("")}
    </table>
  </body>
</html>`;
  return { subject, text, html };
}

function sendgridConfig() {
  return {
    apiKey: String(process.env.SENDGRID_API_KEY || "").trim(),
    fromEmail: String(process.env.REPORT_FROM_EMAIL || DEFAULT_FROM).trim() || DEFAULT_FROM,
    leadToEmail: String(process.env.LEAD_TO_EMAIL || DEFAULT_LEAD_TO).trim() || DEFAULT_LEAD_TO,
  };
}

async function sendSendgridEmail({ to, subject, text, html, replyTo }, fetchImpl = fetch) {
  const { apiKey, fromEmail } = sendgridConfig();
  if (!apiKey) {
    throw Object.assign(new Error("Email delivery is not configured. Please try again later."), { status: 503 });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SENDGRID_TIMEOUT_MS);
  try {
    const response = await fetchImpl(SENDGRID_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: fromEmail, name: "BrandOS Website Grader" },
        reply_to: { email: replyTo || REPLY_TO },
        subject,
        content: [
          { type: "text/plain", value: text },
          { type: "text/html", value: html },
        ],
      }),
      signal: controller.signal,
    });
    if (response.status !== 202 && !response.ok) {
      throw Object.assign(new Error("We could not email your report. Please try again."), { status: 502 });
    }
    return true;
  } catch (error) {
    if (error && error.status) throw error;
    throw Object.assign(new Error("We could not email your report. Please try again."), { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}

async function sendFormsubmitBackup(contact, report, fetchImpl = fetch) {
  try {
    await fetchImpl(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "New BrandOS Website Grader Lead",
        _template: "table",
        _replyto: contact.email,
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        url: report.url,
        detectedCity: report.city,
        detectedService: report.service,
        letterGrade: report.letterGrade,
        overallScore: String(report.overallScore),
        topFailedChecks: report.topIssues.map((issue) => issue.title).join(" | ") || "None listed",
      }),
    });
  } catch {
    // Backup only. SendGrid is the delivery path that must succeed.
  }
}

async function sendGraderReport({ contact, report }, fetchImpl = fetch) {
  const sanitized = sanitizeReport(report);
  const visitor = visitorEmail(contact, sanitized);
  const lead = leadEmail(contact, sanitized);
  const { leadToEmail } = sendgridConfig();

  await sendSendgridEmail(
    {
      to: contact.email,
      subject: visitor.subject,
      text: visitor.text,
      html: visitor.html,
      replyTo: REPLY_TO,
    },
    fetchImpl,
  );
  await sendSendgridEmail(
    {
      to: leadToEmail,
      subject: lead.subject,
      text: lead.text,
      html: lead.html,
      replyTo: contact.email,
    },
    fetchImpl,
  );
  void sendFormsubmitBackup(contact, sanitized, fetchImpl);
  return { ok: true, domain: sanitized.domain, email: contact.email };
}

module.exports = {
  BOOKING_URL,
  PRICING_URL,
  sanitizeReport,
  visitorEmail,
  leadEmail,
  step1ScanEmail,
  shouldSkipStep1Alert,
  sendStep1ScanAlert,
  notifyStep1Scan,
  sendSendgridEmail,
  sendGraderReport,
  sendgridConfig,
};
