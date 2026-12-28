"use strict";

const http = require("node:http");
const dns = require("node:dns").promises;
const { URL } = require("node:url");
const { detectHomepage, emptyDetection, NOT_DETECTED } = require("./detect");
const { validateLeadContact } = require("./validate");
const { sendGraderReport, sendgridConfig, notifyStep1Scan } = require("./mail");

const PORT = Number(process.env.PORT) || 8787;
const PAGE_TIMEOUT_MS = 10_000;
const AUX_TIMEOUT_MS = 5_000;
const LINK_TIMEOUT_MS = 5_000;
const PAGESPEED_TIMEOUT_MS = 12_000;
const MAX_HTML_BYTES = 2_000_000;
const MAX_LINKS = 15;
const MAX_REDIRECTS = 5;
const USER_AGENT =
  "Mozilla/5.0 (compatible; BrandOSGrader/1.0; +https://brandos.webandappbuilders.com/grader/)";

const ALLOWED_ORIGINS = new Set([
  "https://brandos.webandappbuilders.com",
  "https://www.brandos.webandappbuilders.com",
  "https://brandos-g7z2.onrender.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  ...String(process.env.GRADER_ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
]);

const LOCAL_SCHEMA_TYPES = new Set([
  "localbusiness",
  "restaurant",
  "store",
  "professionalservice",
  "medicalbusiness",
  "automotivebusiness",
  "lodgingbusiness",
  "foodestablishment",
  "entertainmentbusiness",
  "nightclub",
  "barorpub",
  "travelagency",
  "touristattraction",
  "dentist",
  "physician",
  "attorney",
  "realestateagent",
  "homeandconstructionbusiness",
  "financialservice",
  "insuranceagency",
  "accountingservice",
  "employmentagency",
  "childcare",
  "drycleaningorlaundry",
  "emergencyservice",
  "governmentoffice",
  "healthandbeautybusiness",
  "sportsactivitylocation",
  "animalshelter",
  "automotivebusiness",
]);

function sendJson(res, status, body, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };
  applyCors(headers, origin);
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function applyCors(headers, origin) {
  if (origin && isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
    headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Accept";
    headers["Access-Control-Max-Age"] = "86400";
  }
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (
      (host === "localhost" || host === "127.0.0.1") &&
      (parsed.protocol === "http:" || parsed.protocol === "https:")
    ) {
      return true;
    }
    return (
      parsed.protocol === "https:" &&
      (host === "brandos.webandappbuilders.com" ||
        host === "www.brandos.webandappbuilders.com" ||
        host === "brandos-g7z2.onrender.com")
    );
  } catch {
    return false;
  }
}

function readBody(req, limit = 8_192) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("Request body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function ipv4ToInt(ip) {
  return ip.split(".").reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;
}

function inCidr(ip, cidr, bits) {
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(cidr) & mask);
}

function isPrivateIp(ip) {
  if (!ip) return true;
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::" || normalized === "0:0:0:0:0:0:0:1") {
    return true;
  }
  if (normalized.startsWith("fe80:") || normalized.startsWith("fc") || normalized.startsWith("fd")) {
    return true;
  }
  const mapped = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  const ipv4 = mapped ? mapped[1] : /^\d+\.\d+\.\d+\.\d+$/.test(normalized) ? normalized : null;
  if (!ipv4) {
    return false;
  }
  return (
    inCidr(ipv4, "0.0.0.0", 8) ||
    inCidr(ipv4, "10.0.0.0", 8) ||
    inCidr(ipv4, "100.64.0.0", 10) ||
    inCidr(ipv4, "127.0.0.0", 8) ||
    inCidr(ipv4, "169.254.0.0", 16) ||
    inCidr(ipv4, "172.16.0.0", 12) ||
    inCidr(ipv4, "192.168.0.0", 16) ||
    inCidr(ipv4, "192.0.0.0", 24) ||
    inCidr(ipv4, "192.0.2.0", 24) ||
    inCidr(ipv4, "198.51.100.0", 24) ||
    inCidr(ipv4, "203.0.113.0", 24) ||
    inCidr(ipv4, "224.0.0.0", 4) ||
    inCidr(ipv4, "240.0.0.0", 4)
  );
}

function hostnameLooksPrivate(hostname) {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host === "metadata.google.internal"
  ) {
    return true;
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.includes(":")) {
    return isPrivateIp(host);
  }
  return false;
}

async function assertPublicUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error("Enter a valid website URL."), { status: 400 });
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw Object.assign(new Error("Only http and https URLs can be scanned."), { status: 400 });
  }
  if (parsed.username || parsed.password) {
    throw Object.assign(new Error("URLs with credentials cannot be scanned."), { status: 400 });
  }
  if (!parsed.hostname || hostnameLooksPrivate(parsed.hostname)) {
    throw Object.assign(new Error("That host cannot be scanned."), { status: 400 });
  }
  if (!parsed.hostname.includes(".") && !/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
    throw Object.assign(new Error("Enter a public website URL."), { status: 400 });
  }

  let records;
  try {
    records = await dns.lookup(parsed.hostname, { all: true, verbatim: true });
  } catch {
    throw Object.assign(new Error("Could not resolve that website host."), { status: 400 });
  }
  if (!records.length || records.some((record) => isPrivateIp(record.address))) {
    throw Object.assign(new Error("That host cannot be scanned."), { status: 400 });
  }
  return parsed;
}

function normalizeInputUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return "";
  }
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal, redirect: "manual" });
  } finally {
    clearTimeout(timer);
  }
}

async function safeFetch(rawUrl, options, timeoutMs) {
  let current = rawUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicUrl(current);
    const response = await fetchWithTimeout(
      current,
      {
        ...options,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: options.accept || "*/*",
          ...(options.headers || {}),
        },
      },
      timeoutMs,
    );
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) {
        return { response, finalUrl: current };
      }
      current = new URL(location, current).toString();
      continue;
    }
    return { response, finalUrl: current };
  }
  throw Object.assign(new Error("Too many redirects."), { status: 400 });
}

async function readLimitedText(response, maxBytes) {
  if (!response.body) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      chunks.push(value.slice(0, Math.max(0, maxBytes - (size - value.byteLength))));
      try {
        await reader.cancel();
      } catch {
        // Ignore cancel errors after we already have enough HTML.
      }
      break;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString("utf8");
}

function decodeEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  return decodeEntities(
    String(html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
}

function firstMatch(html, regex) {
  const match = html.match(regex);
  return match ? match[1] : "";
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  if (!match) return "";
  return decodeEntities(match[2] || match[3] || match[4] || "");
}

function parseHtml(html, pageUrl) {
  const title = decodeEntities(firstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i));
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  let description = "";
  for (const tag of metaTags) {
    const name = (attr(tag, "name") || attr(tag, "property")).toLowerCase();
    if (name === "description" || name === "og:description") {
      description = attr(tag, "content") || description;
      if (name === "description") break;
    }
  }

  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) =>
    stripTags(match[1]),
  );
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) || []).find(
    (tag) => attr(tag, "rel").toLowerCase() === "canonical",
  );
  const canonical = canonicalTag ? attr(canonicalTag, "href") : "";

  const jsonLdBlocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((match) => /application\/ld\+json/i.test(match[1] || ""))
    .map((match) => match[2]);
  const schemaTypes = [];
  const jsonLd = [];
  for (const block of jsonLdBlocks) {
    try {
      const parsedLd = JSON.parse(block);
      collectSchemaTypes(parsedLd, schemaTypes);
      collectJsonLdNodes(parsedLd, jsonLd);
    } catch {
      const typeMatches = [...block.matchAll(/"@type"\s*:\s*"([^"]+)"/gi)];
      for (const match of typeMatches) schemaTypes.push(match[1]);
    }
  }

  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  const imagesMissingAlt = imgTags.filter((tag) => {
    if (/\balt\s*=\s*(""|'')/i.test(tag)) return true;
    return !/\balt\s*=/i.test(tag);
  }).length;

  const hrefs = [...html.matchAll(/<a\b[^>]*href\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(
    (match) => match[2] || match[3] || match[4] || "",
  );
  const telLinks = hrefs.filter((href) => /^tel:/i.test(href.trim()));
  const absoluteLinks = [];
  const seen = new Set();
  for (const href of hrefs) {
    const trimmed = href.trim();
    if (!trimmed || trimmed.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(trimmed)) {
      continue;
    }
    try {
      const resolved = new URL(trimmed, pageUrl);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") continue;
      resolved.hash = "";
      const key = resolved.toString();
      if (seen.has(key)) continue;
      seen.add(key);
      absoluteLinks.push(key);
    } catch {
      // Skip malformed hrefs.
    }
  }

  const lower = html.toLowerCase();
  const hasGa =
    /googletagmanager\.com\/gtm\.js/i.test(html) ||
    /googletagmanager\.com\/gtag\/js/i.test(html) ||
    /google-analytics\.com\/analytics\.js/i.test(html) ||
    /gtag\s*\(/i.test(html) ||
    /google_tag_manager/i.test(html) ||
    /GTM-[A-Z0-9]+/.test(html) ||
    /G-[A-Z0-9]+/.test(html);
  const hasMetaPixel =
    /connect\.facebook\.net/i.test(html) ||
    /fbq\s*\(/i.test(html) ||
    /facebook\.com\/tr\?/i.test(html);

  const formCount = (html.match(/<form\b/gi) || []).length;
  const buttonCount = (html.match(/<button\b/gi) || []).length;
  const ctaPattern =
    /(book|call|contact|quote|schedule|reserve|get started|get a quote|free consult|buy now|order now|sign up|request|appointment)/i;
  const ctaText = stripTags(html).slice(0, 4000);
  const hasCtaCopy = ctaPattern.test(ctaText);
  const hasCta = formCount > 0 || (buttonCount > 0 && hasCtaCopy) || (hasCtaCopy && /<a\b/i.test(html));

  return {
    title,
    description,
    h1s: h1Matches.filter(Boolean),
    canonical,
    schemaTypes: [...new Set(schemaTypes)],
    jsonLd,
    hasLocalSchema: schemaTypes.some((type) => LOCAL_SCHEMA_TYPES.has(String(type).toLowerCase())),
    imagesTotal: imgTags.length,
    imagesMissingAlt,
    telLinks,
    links: absoluteLinks,
    hasGa,
    hasMetaPixel,
    formCount,
    buttonCount,
    hasCta,
    textSample: stripTags(html).slice(0, 8000).toLowerCase(),
    visibleText: stripTags(html).slice(0, 12000),
    hasViewport: metaTags.some((tag) => attr(tag, "name").toLowerCase() === "viewport"),
    htmlLang: Boolean(attr((html.match(/<html\b[^>]*>/i) || [""])[0], "lang")),
    httpsLinksMixed: /<(?:script|img|link)[^>]+(?:src|href)=["']http:\/\//i.test(html),
    lowerHtml: lower,
  };
}

function collectSchemaTypes(node, out) {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectSchemaTypes(item, out);
    return;
  }
  if (typeof node !== "object") return;
  if (node["@type"]) {
    const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
    for (const type of types) out.push(String(type));
  }
  if (node["@graph"]) collectSchemaTypes(node["@graph"], out);
}

function collectJsonLdNodes(node, out) {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdNodes(item, out);
    return;
  }
  if (typeof node !== "object") return;
  out.push(node);
  if (node["@graph"]) collectJsonLdNodes(node["@graph"], out);
}

function keywordPresent(parsed, keyword) {
  if (!keyword) return null;
  const needle = keyword.trim().toLowerCase();
  if (!needle) return null;
  const haystacks = [parsed.title, parsed.description, parsed.h1s.join(" "), parsed.textSample]
    .join(" ")
    .toLowerCase();
  return haystacks.includes(needle);
}

async function checkAuxFile(origin, path) {
  const target = /^https?:\/\//i.test(path) ? path : new URL(path || "/", origin).toString();
  try {
    const { response } = await safeFetch(
      target,
      { method: "GET", accept: "text/plain,application/xml,text/xml,*/*" },
      AUX_TIMEOUT_MS,
    );
    const ok = response.status >= 200 && response.status < 400;
    let text = "";
    if (ok) {
      text = await readLimitedText(response, 20_000);
    }
    return { ok, status: response.status, snippet: text.slice(0, 800), text };
  } catch {
    return { ok: false, status: 0, snippet: "" };
  }
}

function looksLikeSitemap(file) {
  return Boolean(file?.ok && /<urlset|<sitemapindex/i.test(file.snippet || file.text || ""));
}

async function resolveSitemap(origin, sitemapDirect, robots) {
  if (looksLikeSitemap(sitemapDirect)) return sitemapDirect;
  const declared = [...String(robots.text || "").matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((match) => match[1]);
  for (const candidate of declared.slice(0, 3)) {
    try {
      const absolute = new URL(candidate, origin).toString();
      const result = await checkAuxFile(absolute, absolute);
      if (looksLikeSitemap(result) || result.ok) {
        return { ...result, ok: looksLikeSitemap(result) || result.ok };
      }
    } catch {
      // Try the next declared sitemap URL.
    }
  }
  return sitemapDirect;
}

async function checkLink(url) {
  try {
    let { response } = await safeFetch(url, { method: "HEAD", accept: "*/*" }, LINK_TIMEOUT_MS);
    if ([403, 405, 400, 501].includes(response.status) || response.status === 0) {
      ({ response } = await safeFetch(url, { method: "GET", accept: "*/*" }, LINK_TIMEOUT_MS));
    }
    const status = response.status;
    const broken = status >= 400 || status === 0;
    return { url, status, broken, error: null };
  } catch (error) {
    return {
      url,
      status: 0,
      broken: true,
      error: error && error.name === "AbortError" ? "timeout" : "unreachable",
    };
  }
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current], current);
    }
  }
  const runners = Array.from({ length: Math.min(limit, items.length) }, () => run());
  await Promise.all(runners);
  return results;
}

function pageSpeedApiKey() {
  return String(process.env.PAGESPEED_API_KEY || "").trim();
}

function pageSpeedUnavailable(reason) {
  return { available: false, error: reason };
}

function isPageSpeedQuotaError(status, payload) {
  if (status === 429) return true;
  const message = String(payload?.error?.message || payload?.error?.status || "").toLowerCase();
  return (
    message.includes("quota") ||
    message.includes("resource_exhausted") ||
    message.includes("rate limit") ||
    message.includes("queries per day")
  );
}

async function fetchPageSpeed(url, strategy) {
  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  endpoint.searchParams.append("category", "performance");
  endpoint.searchParams.append("category", "seo");
  endpoint.searchParams.append("category", "best-practices");
  const apiKey = pageSpeedApiKey();
  if (apiKey) {
    endpoint.searchParams.set("key", apiKey);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PAGESPEED_TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, { signal: controller.signal });
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    if (!response.ok || !data?.lighthouseResult) {
      if (isPageSpeedQuotaError(response.status, data)) {
        return pageSpeedUnavailable("quota");
      }
      return pageSpeedUnavailable(response.status ? `http-${response.status}` : "unavailable");
    }
    const categories = data?.lighthouseResult?.categories || {};
    const audits = data?.lighthouseResult?.audits || {};
    const scoreOf = (key) =>
      typeof categories[key]?.score === "number" ? Math.round(categories[key].score * 100) : null;
    return {
      available: true,
      strategy,
      performance: scoreOf("performance"),
      seo: scoreOf("seo"),
      bestPractices: scoreOf("best-practices"),
      lcpMs: audits["largest-contentful-paint"]?.numericValue ?? null,
      fcpMs: audits["first-contentful-paint"]?.numericValue ?? null,
      interactiveMs: audits.interactive?.numericValue ?? null,
    };
  } catch (error) {
    return pageSpeedUnavailable(error && error.name === "AbortError" ? "timeout" : "unavailable");
  } finally {
    clearTimeout(timer);
  }
}

function letterGrade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function buildReport({
  url,
  finalUrl,
  keyword,
  manualKeyword,
  detected,
  businessName,
  loadTimeMs,
  https,
  parsed,
  robots,
  sitemap,
  linkResults,
  pageSpeedMobile,
  pageSpeedDesktop,
}) {
  const detection = detected || emptyDetection();
  const keywordHit = keywordPresent(parsed, keyword);
  const brokenLinks = linkResults.filter((item) => item.broken);
  const titleLen = parsed.title.length;
  const descLen = parsed.description.length;

  const checks = [];
  const addCheck = (check) => checks.push(check);

  addCheck({
    id: "https",
    category: "seo",
    label: "HTTPS",
    passed: https,
    severity: "high",
    detail: https ? "The site loads over HTTPS." : "The site is not served over HTTPS.",
    fix: "Install an SSL certificate and redirect all HTTP traffic to HTTPS.",
  });
  addCheck({
    id: "title",
    category: "seo",
    label: "Title tag",
    passed: titleLen >= 3 && titleLen <= 70,
    severity: "high",
    detail: parsed.title
      ? `Title is ${titleLen} characters: “${parsed.title}”.`
      : "No <title> tag was found.",
    fix: "Write a unique 50–60 character title that names the business and primary service.",
  });
  addCheck({
    id: "meta-description",
    category: "seo",
    label: "Meta description",
    passed: descLen >= 50 && descLen <= 170,
    severity: "high",
    detail: parsed.description
      ? `Meta description is ${descLen} characters.`
      : "No meta description was found.",
    fix: "Add a 140–160 character meta description with the offer, city, and a reason to click.",
  });
  addCheck({
    id: "h1",
    category: "seo",
    label: "H1 heading",
    passed: parsed.h1s.length >= 1,
    severity: "high",
    detail:
      parsed.h1s.length === 1
        ? `H1: “${parsed.h1s[0]}”.`
        : parsed.h1s.length > 1
          ? `Found ${parsed.h1s.length} H1 headings.`
          : "No H1 heading was found.",
    fix: "Use one clear H1 that states what the business does and where it serves customers.",
  });
  addCheck({
    id: "canonical",
    category: "seo",
    label: "Canonical tag",
    passed: Boolean(parsed.canonical),
    severity: "medium",
    detail: parsed.canonical ? `Canonical: ${parsed.canonical}` : "No canonical link tag was found.",
    fix: "Add a canonical URL so Google indexes the preferred version of each page.",
  });
  addCheck({
    id: "robots",
    category: "seo",
    label: "robots.txt",
    passed: robots.ok,
    severity: "medium",
    detail: robots.ok ? "robots.txt responded successfully." : "robots.txt was missing or unreachable.",
    fix: "Publish a robots.txt file that allows crawling and points to the sitemap.",
  });
  addCheck({
    id: "sitemap",
    category: "seo",
    label: "sitemap.xml",
    passed: looksLikeSitemap(sitemap) || Boolean(sitemap.ok && /<urlset|<sitemapindex/i.test(sitemap.text || sitemap.snippet || "")),
    severity: "medium",
    detail: sitemap.ok ? "sitemap.xml responded successfully." : "sitemap.xml was missing or unreachable.",
    fix: "Publish an XML sitemap and submit it in Google Search Console.",
  });
  addCheck({
    id: "local-schema",
    category: "seo",
    label: "Local business schema",
    passed: parsed.hasLocalSchema,
    severity: "medium",
    detail: parsed.hasLocalSchema
      ? `Found schema types: ${parsed.schemaTypes.join(", ")}.`
      : parsed.schemaTypes.length
        ? `Schema found (${parsed.schemaTypes.join(", ")}), but no LocalBusiness type.`
        : "No LocalBusiness JSON-LD schema was found.",
    fix: "Add LocalBusiness JSON-LD with name, address, phone, hours, and geo coordinates.",
  });
  addCheck({
    id: "detected-city",
    category: "seo",
    label: "City / location on homepage",
    passed: Boolean(detection.cityDetected && detection.cityInTitleH1),
    severity: "medium",
    detail: detection.cityDetected
      ? detection.cityInTitleH1
        ? `Google can see the location “${detection.city}” in the homepage title or H1.`
        : `Location “${detection.city}” was found on the homepage, but it is missing from the title and H1.`
      : `${NOT_DETECTED}. Add the city you serve to the title, H1, LocalBusiness schema, and visible address.`,
    fix: "Put the city you serve in the title, H1, LocalBusiness schema, and a visible address.",
  });
  addCheck({
    id: "detected-service",
    category: "seo",
    label: "Main service / keyword on homepage",
    passed: Boolean(detection.serviceDetected && detection.serviceInTitleH1),
    severity: "medium",
    detail: detection.serviceDetected
      ? detection.serviceInTitleH1
        ? `Google can see the main service “${detection.service}” in the homepage title or H1.`
        : `Main service “${detection.service}” was inferred from the homepage, but it is missing from the title and H1.`
      : `${NOT_DETECTED}. Name the primary service in the title and H1 so Google knows what you offer.`,
    fix: "Name the primary service in the title, H1, and opening copy.",
  });
  if (keyword) {
    addCheck({
      id: "keyword",
      category: "seo",
      label: manualKeyword ? "Target keyword presence" : "Inferred local keyword presence",
      passed: Boolean(keywordHit),
      severity: "medium",
      detail: keywordHit
        ? `“${keyword}” appears in the page title, headings, or body.`
        : `“${keyword}” was not found in the title, meta description, H1, or visible copy.`,
      fix: `Work “${keyword}” into the title, H1, and opening copy in a natural way.`,
    });
  }

  const mobileScore = pageSpeedMobile?.available ? pageSpeedMobile.performance : null;
  const desktopScore = pageSpeedDesktop?.available ? pageSpeedDesktop.performance : null;
  addCheck({
    id: "pagespeed-mobile",
    category: "speed",
    label: "PageSpeed mobile score",
    passed: mobileScore == null ? loadTimeMs <= 3000 : mobileScore >= 70,
    severity: "high",
    detail:
      mobileScore == null
        ? `PageSpeed mobile data was unavailable. HTML response time was ${loadTimeMs} ms.`
        : `Google PageSpeed mobile performance is ${mobileScore}/100.`,
    fix: "Compress images, defer unused JavaScript, and serve modern image formats to lift the mobile score.",
  });
  addCheck({
    id: "load-time",
    category: "speed",
    label: "HTML response time",
    passed: loadTimeMs <= 2500,
    severity: "medium",
    detail: `The homepage HTML responded in ${loadTimeMs} ms.`,
    fix: "Use caching, a CDN, and a fast host so the first HTML byte arrives quickly.",
  });
  addCheck({
    id: "viewport",
    category: "speed",
    label: "Mobile viewport",
    passed: parsed.hasViewport,
    severity: "high",
    detail: parsed.hasViewport
      ? "A mobile viewport meta tag is present."
      : "No mobile viewport meta tag was found.",
    fix: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.",
  });

  addCheck({
    id: "broken-links",
    category: "links",
    label: "Broken links",
    passed: brokenLinks.length === 0,
    severity: "high",
    detail:
      linkResults.length === 0
        ? "No crawlable links were found to sample."
        : `Checked ${linkResults.length} links and found ${brokenLinks.length} broken or unreachable.`,
    fix: "Fix or remove links that return 4xx/5xx errors or time out.",
  });
  addCheck({
    id: "image-alt",
    category: "links",
    label: "Image alt text",
    passed: parsed.imagesMissingAlt === 0,
    severity: "medium",
    detail:
      parsed.imagesTotal === 0
        ? "No <img> tags were found on the scanned page."
        : `${parsed.imagesMissingAlt} of ${parsed.imagesTotal} images are missing alt text.`,
    fix: "Add descriptive alt text to every meaningful image.",
  });

  addCheck({
    id: "tel-link",
    category: "conversion",
    label: "Clickable phone number",
    passed: parsed.telLinks.length > 0,
    severity: "high",
    detail: parsed.telLinks.length
      ? `Found ${parsed.telLinks.length} tel: link${parsed.telLinks.length === 1 ? "" : "s"}.`
      : "No clickable tel: phone link was found.",
    fix: "Add a tap-to-call tel: link in the header and footer.",
  });
  addCheck({
    id: "cta",
    category: "conversion",
    label: "Above-the-fold CTA or form",
    passed: parsed.hasCta,
    severity: "high",
    detail: parsed.hasCta
      ? `Found ${parsed.formCount} form(s) and conversion-oriented calls to action.`
      : "No clear form or call-to-action language was detected.",
    fix: "Place a visible Book / Call / Get a Quote button and a short lead form near the top of the page.",
  });
  addCheck({
    id: "analytics",
    category: "conversion",
    label: "Google Analytics or Tag Manager",
    passed: parsed.hasGa,
    severity: "medium",
    detail: parsed.hasGa
      ? "Google Analytics or Google Tag Manager was detected."
      : "Google Analytics / GTM was not detected.",
    fix: "Install GA4 through Google Tag Manager so calls, forms, and bookings can be measured.",
  });
  addCheck({
    id: "meta-pixel",
    category: "conversion",
    label: "Meta Pixel",
    passed: parsed.hasMetaPixel,
    severity: "low",
    detail: parsed.hasMetaPixel ? "Meta Pixel was detected." : "Meta Pixel was not detected.",
    fix: "Install the Meta Pixel if you run Facebook or Instagram ads.",
  });

  const seoChecks = checks.filter((check) => check.category === "seo");
  const seoScore = clampScore((seoChecks.filter((check) => check.passed).length / seoChecks.length) * 100);

  let speedScore;
  if (mobileScore != null) {
    const loadBonus = loadTimeMs <= 1500 ? 100 : loadTimeMs <= 3000 ? 75 : loadTimeMs <= 5000 ? 50 : 25;
    speedScore = clampScore(mobileScore * 0.75 + loadBonus * 0.15 + (parsed.hasViewport ? 10 : 0));
  } else {
    const loadScore = loadTimeMs <= 800 ? 95 : loadTimeMs <= 1500 ? 85 : loadTimeMs <= 3000 ? 70 : loadTimeMs <= 5000 ? 50 : 30;
    speedScore = clampScore(loadScore * 0.8 + (parsed.hasViewport ? 20 : 0));
  }

  let linksScore = 100;
  if (linkResults.length) {
    linksScore -= Math.min(70, brokenLinks.length * 18);
  }
  if (parsed.imagesTotal) {
    linksScore -= Math.min(30, parsed.imagesMissingAlt * 6);
  }
  linksScore = clampScore(linksScore);

  const conversionChecks = checks.filter((check) => check.category === "conversion");
  const conversionWeights = { "tel-link": 30, cta: 30, analytics: 25, "meta-pixel": 15 };
  const conversionScore = clampScore(
    conversionChecks.reduce((sum, check) => sum + (check.passed ? conversionWeights[check.id] || 0 : 0), 0),
  );

  const overallScore = clampScore(speedScore * 0.3 + seoScore * 0.3 + linksScore * 0.2 + conversionScore * 0.2);
  const failed = checks
    .filter((check) => !check.passed)
    .sort((a, b) => severityRank(b.severity) - severityRank(a.severity));

  return {
    ok: true,
    source: "grader-api",
    url,
    finalUrl,
    keyword: keyword || "",
    detected: detection,
    businessName: businessName || detection.signals?.schemaName || "",
    scannedAt: new Date().toISOString(),
    loadTimeMs,
    overallScore,
    letterGrade: letterGrade(overallScore),
    pageSpeed: {
      mobile: mobileScore,
      desktop: desktopScore,
      seo: pageSpeedMobile?.seo ?? null,
      bestPractices: pageSpeedMobile?.bestPractices ?? null,
      available: Boolean(pageSpeedMobile?.available),
      lcpMs: pageSpeedMobile?.lcpMs ?? null,
    },
    categories: {
      speed: {
        id: "speed",
        label: "Speed & Mobile",
        score: speedScore,
        summary:
          mobileScore != null
            ? `Mobile PageSpeed ${mobileScore}/100 · HTML in ${loadTimeMs} ms`
            : `HTML responded in ${loadTimeMs} ms`,
        details: {
          mobileScore,
          desktopScore,
          loadTimeMs,
          viewport: parsed.hasViewport,
        },
      },
      seo: {
        id: "seo",
        label: "SEO & Google Visibility",
        score: seoScore,
        summary: `${seoChecks.filter((check) => check.passed).length} of ${seoChecks.length} visibility checks passed`,
        details: {
          title: parsed.title,
          description: parsed.description,
          h1: parsed.h1s[0] || "",
          https,
          robots: robots.ok,
          sitemap: sitemap.ok,
          localSchema: parsed.hasLocalSchema,
          keywordHit,
          detectedCity: detection.city,
          detectedService: detection.service,
          inferredKeyword: detection.inferredKeyword,
        },
      },
      links: {
        id: "links",
        label: "Broken Links & Images",
        score: linksScore,
        summary: `${linkResults.length} links checked · ${brokenLinks.length} broken · ${parsed.imagesMissingAlt} images missing alt`,
        details: {
          checked: linkResults.length,
          broken: brokenLinks.length,
          brokenLinks: brokenLinks.slice(0, 8),
          imagesTotal: parsed.imagesTotal,
          imagesMissingAlt: parsed.imagesMissingAlt,
        },
      },
      conversion: {
        id: "conversion",
        label: "Conversion & Tracking",
        score: conversionScore,
        summary: [
          parsed.telLinks.length ? "Click-to-call found" : "No click-to-call",
          parsed.hasCta ? "CTA/form found" : "Weak CTA",
          parsed.hasGa ? "GA/GTM found" : "No GA/GTM",
          parsed.hasMetaPixel ? "Meta Pixel found" : "No Meta Pixel",
        ].join(" · "),
        details: {
          telLinks: parsed.telLinks.length,
          hasCta: parsed.hasCta,
          hasGa: parsed.hasGa,
          hasMetaPixel: parsed.hasMetaPixel,
        },
      },
    },
    checks,
    topIssues: failed.slice(0, 5).map((check) => ({
      id: check.id,
      category: check.category,
      title: check.label,
      detail: check.detail,
      fix: check.fix,
      severity: check.severity,
    })),
    fixChecklist: checks.map((check) => ({
      id: check.id,
      category: check.category,
      title: check.label,
      passed: check.passed,
      detail: check.detail,
      fix: check.fix,
      severity: check.severity,
    })),
  };
}

function severityRank(severity) {
  if (severity === "high") return 3;
  if (severity === "medium") return 2;
  return 1;
}

async function gradeWebsite({ url, keyword, businessName }) {
  const normalized = normalizeInputUrl(url);
  if (!normalized) {
    throw Object.assign(new Error("Enter a valid website URL."), { status: 400 });
  }
  const parsedUrl = await assertPublicUrl(normalized);
  const started = Date.now();
  let pageFetch;
  try {
    pageFetch = await safeFetch(
      parsedUrl.toString(),
      { method: "GET", accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8" },
      PAGE_TIMEOUT_MS,
    );
  } catch (error) {
    if (error && error.status) throw error;
    throw Object.assign(
      new Error(error && error.name === "AbortError" ? "The website took too long to respond." : "Could not fetch that website."),
      { status: 502 },
    );
  }
  const loadTimeMs = Date.now() - started;
  const { response, finalUrl } = pageFetch;
  if (response.status >= 400) {
    throw Object.assign(new Error(`The website returned HTTP ${response.status}.`), { status: 502 });
  }
  const html = await readLimitedText(response, MAX_HTML_BYTES);
  const parsed = parseHtml(html, finalUrl);
  const detected = detectHomepage({ html, parsed, pageUrl: finalUrl });
  const manualKeyword = String(keyword || "").trim();
  const keywordForCheck = manualKeyword || detected.inferredKeyword || "";
  const origin = new URL(finalUrl).origin;
  const https = finalUrl.startsWith("https://");

  const sampleLinks = parsed.links.slice(0, MAX_LINKS);
  const [robots, sitemapDirect, linkResults, pageSpeedMobile] = await Promise.all([
    checkAuxFile(origin, "/robots.txt"),
    checkAuxFile(origin, "/sitemap.xml"),
    mapPool(sampleLinks, 5, checkLink),
    fetchPageSpeed(finalUrl, "mobile").catch(() => pageSpeedUnavailable("unavailable")),
  ]);
  const sitemap = await resolveSitemap(origin, sitemapDirect, robots);

  let pageSpeedDesktop = { available: false };
  if (pageSpeedMobile?.available) {
    pageSpeedDesktop = await fetchPageSpeed(finalUrl, "desktop").catch(() =>
      pageSpeedUnavailable("unavailable"),
    );
  }

  return buildReport({
    url: normalized,
    finalUrl,
    keyword: keywordForCheck,
    manualKeyword,
    detected,
    businessName: String(businessName || "").trim(),
    loadTimeMs,
    https,
    parsed,
    robots,
    sitemap,
    linkResults,
    pageSpeedMobile,
    pageSpeedDesktop,
  });
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  const host = req.headers.host || "localhost";
  const requestUrl = new URL(req.url || "/", `http://${host}`);

  if (req.method === "OPTIONS") {
    const headers = {};
    applyCors(headers, origin);
    res.writeHead(204, headers);
    res.end();
    return;
  }

  try {
    if (req.method === "GET" && requestUrl.pathname === "/health") {
      sendJson(res, 200, { ok: true, service: "brandos-grader-api" }, origin);
      return;
    }

    if (req.method === "POST" && requestUrl.pathname === "/api/grade") {
      const raw = await readBody(req);
      let payload = {};
      try {
        payload = raw ? JSON.parse(raw) : {};
      } catch {
        sendJson(res, 400, { ok: false, error: "Send JSON with a url field." }, origin);
        return;
      }
      const report = await gradeWebsite({
        url: payload.url,
        keyword: payload.keyword,
        businessName: payload.businessName,
      });
      sendJson(res, 200, report, origin);
      notifyStep1Scan(report);
      return;
    }

    if (req.method === "POST" && requestUrl.pathname === "/api/send-report") {
      const raw = await readBody(req, 262_144);
      let payload = {};
      try {
        payload = raw ? JSON.parse(raw) : {};
      } catch {
        sendJson(res, 400, { ok: false, error: "Send JSON with name, phone, email, and report." }, origin);
        return;
      }
      const contact = await validateLeadContact({
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
      });
      if (!contact.ok) {
        sendJson(res, 400, { ok: false, error: contact.error }, origin);
        return;
      }
      if (!sendgridConfig().apiKey) {
        sendJson(
          res,
          503,
          { ok: false, error: "Email delivery is not configured. Please try again later." },
          origin,
        );
        return;
      }
      const delivery = await sendGraderReport({
        contact: {
          name: contact.name,
          phone: contact.phone,
          email: contact.email,
        },
        report: payload.report,
      });
      sendJson(res, 200, { ok: true, emailed: true, domain: delivery.domain, email: delivery.email }, origin);
      return;
    }

    sendJson(res, 404, { ok: false, error: "Not found" }, origin);
  } catch (error) {
    const status = error && error.status ? error.status : 500;
    sendJson(
      res,
      status,
      { ok: false, error: error && error.message ? error.message : "Scan failed." },
      origin,
    );
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`BrandOS grader API listening on 0.0.0.0:${PORT}`);
});
