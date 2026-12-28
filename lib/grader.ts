import { FORMSUBMIT_ENDPOINT, type LeadSubmitResult } from "@/lib/leads";
import { normalizeWebsite } from "@/lib/quiz";

export const DEFAULT_GRADER_API_URL = "https://brandos-grader-api.onrender.com/api/grade";
export const GRADER_PATH = "/grader/";
export const GRADER_UNLOCK_PREFIX = "brandos-grader-unlock:";

export type GradeLetter = "A" | "B" | "C" | "D" | "F";
export type CheckSeverity = "high" | "medium" | "low";
export type GradeSource = "grader-api" | "pagespeed";

export type GradeIssue = {
  id: string;
  category: string;
  title: string;
  detail: string;
  fix: string;
  severity: CheckSeverity;
};

export type GradeCheck = GradeIssue & {
  passed: boolean;
};

export type GradeCategory = {
  id: string;
  label: string;
  score: number | null;
  summary: string;
  details?: Record<string, unknown>;
};

export const NOT_DETECTED = "Not clearly detected on homepage";

export type DetectedHomepage = {
  city: string;
  service: string;
  inferredKeyword: string;
  cityDetected: boolean;
  serviceDetected: boolean;
  cityInTitleH1: boolean;
  serviceInTitleH1: boolean;
  notes: string[];
  signals?: Record<string, unknown>;
};

export type GradeReport = {
  ok: true;
  source: GradeSource;
  url: string;
  finalUrl: string;
  keyword: string;
  detected?: DetectedHomepage;
  businessName: string;
  scannedAt: string;
  loadTimeMs: number | null;
  overallScore: number;
  letterGrade: GradeLetter;
  pageSpeed: {
    mobile: number | null;
    desktop: number | null;
    seo: number | null;
    bestPractices: number | null;
    available: boolean;
    lcpMs: number | null;
  };
  categories: {
    speed: GradeCategory;
    seo: GradeCategory;
    links: GradeCategory;
    conversion: GradeCategory;
  };
  checks: GradeCheck[];
  topIssues: GradeIssue[];
  fixChecklist: GradeCheck[];
};

export type GradeError = { ok: false; error: string };

export type GradeLead = {
  name: string;
  email: string;
  phone: string;
  website: string;
  keyword: string;
  detectedCity: string;
  detectedService: string;
  grade: string;
  score: number;
  topIssues: string[];
};

export function detectedFromReport(report: GradeReport): DetectedHomepage {
  if (report.detected?.city || report.detected?.service) {
    return {
      city: report.detected.city || NOT_DETECTED,
      service: report.detected.service || NOT_DETECTED,
      inferredKeyword: report.detected.inferredKeyword || report.keyword || "",
      cityDetected: Boolean(report.detected.cityDetected),
      serviceDetected: Boolean(report.detected.serviceDetected),
      cityInTitleH1: Boolean(report.detected.cityInTitleH1),
      serviceInTitleH1: Boolean(report.detected.serviceInTitleH1),
      notes: Array.isArray(report.detected.notes) ? report.detected.notes : [],
      signals: report.detected.signals,
    };
  }
  return {
    city: NOT_DETECTED,
    service: NOT_DETECTED,
    inferredKeyword: report.keyword || "",
    cityDetected: false,
    serviceDetected: false,
    cityInTitleH1: false,
    serviceInTitleH1: false,
    notes: [
      "City / location is not clearly stated on the homepage title, H1, schema, or address.",
      "Main service / keyword is not clearly stated on the homepage title, H1, or schema.",
    ],
  };
}

type PageSpeedAudit = {
  id?: string;
  title?: string;
  description?: string;
  score?: number | null;
  displayValue?: string;
  numericValue?: number;
};

type PageSpeedPayload = {
  lighthouseResult?: {
    finalUrl?: string;
    requestedUrl?: string;
    categories?: Record<string, { score?: number | null }>;
    audits?: Record<string, PageSpeedAudit>;
  };
  error?: { message?: string };
};

function letterGrade(score: number): GradeLetter {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

const GRADER_API_TIMEOUT_MS = 70_000;
const GRADER_API_ATTEMPTS = 3;
const FRIENDLY_SCAN_ERROR = "The live scan could not finish. Please try again in a minute.";

function graderApiUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_GRADER_API_URL?.trim();
  return fromEnv || DEFAULT_GRADER_API_URL;
}

function graderHealthUrl(): string {
  try {
    const url = new URL(graderApiUrl());
    url.pathname = "/health";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return "https://brandos-grader-api.onrender.com/health";
  }
}

function looksLikeGoogleQuotaError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("quota exceeded") ||
    lower.includes("queries per day") ||
    lower.includes("pagespeedonline.googleapis.com") ||
    lower.includes("resource_exhausted") ||
    lower.includes("project_number:")
  );
}

export function publicScanError(message: string | undefined): string {
  const text = String(message || "").trim();
  if (!text || looksLikeGoogleQuotaError(text)) return FRIENDLY_SCAN_ERROR;
  return text;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function fetchJson(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const raw = await response.text();
    let data: unknown = null;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = null;
    }
    return { ok: response.ok, status: response.status, data };
  } finally {
    window.clearTimeout(timer);
  }
}

function isGradeReport(value: unknown): value is GradeReport {
  if (!value || typeof value !== "object") return false;
  const report = value as Partial<GradeReport>;
  return (
    report.ok === true &&
    typeof report.overallScore === "number" &&
    typeof report.letterGrade === "string" &&
    Boolean(report.categories)
  );
}

function auditPassed(audit: PageSpeedAudit | undefined): boolean | null {
  if (!audit || typeof audit.score !== "number") return null;
  return audit.score >= 0.9;
}

function categoryScore(payload: PageSpeedPayload, key: string): number | null {
  const score = payload.lighthouseResult?.categories?.[key]?.score;
  return typeof score === "number" ? Math.round(score * 100) : null;
}

function pageSpeedUrl(url: string, strategy: "mobile" | "desktop"): string {
  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  endpoint.searchParams.append("category", "performance");
  endpoint.searchParams.append("category", "seo");
  endpoint.searchParams.append("category", "best-practices");
  return endpoint.toString();
}

function buildPageSpeedReport(
  url: string,
  keyword: string,
  businessName: string,
  mobile: PageSpeedPayload,
  desktop: PageSpeedPayload | null,
): GradeReport {
  const audits = mobile.lighthouseResult?.audits || {};
  const performance = categoryScore(mobile, "performance");
  const seo = categoryScore(mobile, "seo");
  const bestPractices = categoryScore(mobile, "best-practices");
  const desktopPerf = desktop ? categoryScore(desktop, "performance") : null;
  const loadTimeMs =
    typeof audits.interactive?.numericValue === "number"
      ? Math.round(audits.interactive.numericValue)
      : typeof audits["speed-index"]?.numericValue === "number"
        ? Math.round(audits["speed-index"].numericValue)
        : null;

  const checks: GradeCheck[] = [];
  const addAuditCheck = (
    id: string,
    category: string,
    label: string,
    auditId: string,
    severity: CheckSeverity,
    fix: string,
  ) => {
    const audit = audits[auditId];
    const passed = auditPassed(audit);
    if (passed == null) return;
    checks.push({
      id,
      category,
      title: label,
      passed,
      severity,
      detail: audit?.displayValue
        ? `${label}: ${audit.displayValue}`
        : passed
          ? `${label} passed in Google PageSpeed.`
          : audit?.title || `${label} failed in Google PageSpeed.`,
      fix,
    });
  };

  addAuditCheck(
    "pagespeed-mobile",
    "speed",
    "PageSpeed mobile score",
    "largest-contentful-paint",
    "high",
    "Compress images, defer unused JavaScript, and improve server response time.",
  );
  if (performance != null) {
    checks.push({
      id: "mobile-performance",
      category: "speed",
      title: "Mobile performance",
      passed: performance >= 70,
      severity: "high",
      detail: `Google PageSpeed mobile performance is ${performance}/100.`,
      fix: "Improve Core Web Vitals: largest contentful paint, unused JavaScript, and image weight.",
    });
  }
  addAuditCheck(
    "viewport",
    "speed",
    "Mobile viewport",
    "viewport",
    "high",
    "Add a mobile viewport meta tag so the page scales on phones.",
  );
  addAuditCheck(
    "title",
    "seo",
    "Title tag",
    "document-title",
    "high",
    "Write a unique title that names the business and primary service.",
  );
  addAuditCheck(
    "meta-description",
    "seo",
    "Meta description",
    "meta-description",
    "high",
    "Add a concise meta description with the offer and city.",
  );
  addAuditCheck(
    "https",
    "seo",
    "HTTPS",
    "is-on-https",
    "high",
    "Serve every page over HTTPS and redirect HTTP to HTTPS.",
  );
  addAuditCheck(
    "crawlable",
    "seo",
    "Indexable page",
    "is-crawlable",
    "high",
    "Remove noindex tags or robots rules that block Google.",
  );
  addAuditCheck(
    "robots",
    "seo",
    "robots.txt",
    "robots-txt",
    "medium",
    "Publish a valid robots.txt file.",
  );
  addAuditCheck(
    "canonical",
    "seo",
    "Canonical tag",
    "canonical",
    "medium",
    "Add a canonical URL for the preferred page.",
  );
  addAuditCheck(
    "image-alt",
    "links",
    "Image alt text",
    "image-alt",
    "medium",
    "Add descriptive alt text to every meaningful image.",
  );
  addAuditCheck(
    "crawlable-anchors",
    "links",
    "Crawlable links",
    "crawlable-anchors",
    "medium",
    "Use real href values so Google and visitors can follow every link.",
  );
  addAuditCheck(
    "link-text",
    "links",
    "Descriptive link text",
    "link-text",
    "low",
    "Replace vague link text like “click here” with specific labels.",
  );

  const speedScore = performance ?? 0;
  const seoScore = seo ?? 0;
  const linksScore = bestPractices ?? seo ?? 0;
  const availableScores = [performance, seo, bestPractices].filter((value): value is number => value != null);
  const overallScore = clampScore(
    availableScores.length
      ? availableScores.reduce((sum, value) => sum + value, 0) / availableScores.length
      : 0,
  );

  const failed = checks
    .filter((check) => !check.passed)
    .sort((a, b) => severityWeight(b.severity) - severityWeight(a.severity));

  return {
    ok: true,
    source: "pagespeed",
    url,
    finalUrl: mobile.lighthouseResult?.finalUrl || url,
    keyword,
    detected: {
      city: NOT_DETECTED,
      service: NOT_DETECTED,
      inferredKeyword: keyword,
      cityDetected: false,
      serviceDetected: false,
      cityInTitleH1: false,
      serviceInTitleH1: false,
      notes: [
        "This fallback scan could not read homepage city or service signals.",
      ],
    },
    businessName,
    scannedAt: new Date().toISOString(),
    loadTimeMs,
    overallScore,
    letterGrade: letterGrade(overallScore),
    pageSpeed: {
      mobile: performance,
      desktop: desktopPerf,
      seo,
      bestPractices,
      available: true,
      lcpMs:
        typeof audits["largest-contentful-paint"]?.numericValue === "number"
          ? Math.round(audits["largest-contentful-paint"].numericValue)
          : null,
    },
    categories: {
      speed: {
        id: "speed",
        label: "Speed & Mobile",
        score: speedScore,
        summary:
          desktopPerf != null
            ? `Mobile ${performance ?? "—"}/100 · Desktop ${desktopPerf}/100`
            : `Mobile PageSpeed ${performance ?? "—"}/100`,
        details: { mobileScore: performance, desktopScore: desktopPerf, loadTimeMs },
      },
      seo: {
        id: "seo",
        label: "SEO & Google Visibility",
        score: seoScore,
        summary: seo != null ? `Google PageSpeed SEO ${seo}/100` : "SEO audits from PageSpeed",
        details: {
          title: audits["document-title"]?.score ?? null,
          description: audits["meta-description"]?.score ?? null,
        },
      },
      links: {
        id: "links",
        label: "Broken Links & Images",
        score: linksScore,
        summary: "Image alt and crawlable-link audits from Google PageSpeed",
        details: {
          imageAlt: audits["image-alt"]?.score ?? null,
          crawlableAnchors: audits["crawlable-anchors"]?.score ?? null,
        },
      },
      conversion: {
        id: "conversion",
        label: "Conversion & Tracking",
        score: null,
        summary: "Phone, CTA, and tracking tags need the full BrandOS scanner.",
        details: { available: false },
      },
    },
    checks,
    topIssues: failed.slice(0, 5).map((check) => ({
      id: check.id,
      category: check.category,
      title: check.title,
      detail: check.detail,
      fix: check.fix,
      severity: check.severity,
    })),
    fixChecklist: checks,
  };
}

function severityWeight(severity: CheckSeverity): number {
  if (severity === "high") return 3;
  if (severity === "medium") return 2;
  return 1;
}

async function gradeWithPageSpeed(
  url: string,
  keyword: string,
  businessName: string,
): Promise<GradeReport | GradeError> {
  try {
    const mobileResult = await fetchJson(pageSpeedUrl(url, "mobile"), { method: "GET" }, 45_000);
    const mobile = (mobileResult.data || {}) as PageSpeedPayload;
    if (!mobileResult.ok || !mobile.lighthouseResult) {
      return { ok: false, error: FRIENDLY_SCAN_ERROR };
    }
    let desktop: PageSpeedPayload | null = null;
    try {
      const desktopResult = await fetchJson(pageSpeedUrl(url, "desktop"), { method: "GET" }, 30_000);
      if (desktopResult.ok) desktop = desktopResult.data as PageSpeedPayload;
    } catch {
      desktop = null;
    }
    return buildPageSpeedReport(url, keyword, businessName, mobile, desktop);
  } catch {
    return {
      ok: false,
      error: "The live scan could not finish. Check the URL and try again.",
    };
  }
}

async function wakeGraderApi(): Promise<void> {
  try {
    await fetchJson(graderHealthUrl(), { method: "GET", headers: { Accept: "application/json" } }, 12_000);
  } catch {
    // The scanner may still be waking up. The grade request retries below.
  }
}

async function gradeWithApi(
  url: string,
  keyword: string,
  businessName: string,
): Promise<GradeReport | GradeError | null> {
  let lastClientError: GradeError | null = null;

  for (let attempt = 1; attempt <= GRADER_API_ATTEMPTS; attempt += 1) {
    try {
      const apiResult = await fetchJson(
        graderApiUrl(),
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ url, keyword, businessName }),
        },
        GRADER_API_TIMEOUT_MS,
      );
      if (apiResult.ok && isGradeReport(apiResult.data)) {
        return apiResult.data;
      }
      if (apiResult.status >= 400 && apiResult.status < 500) {
        const payload = apiResult.data as { error?: string } | null;
        lastClientError = {
          ok: false,
          error: publicScanError(payload?.error) || "That website could not be scanned.",
        };
        return lastClientError;
      }
    } catch {
      // Cold starts, CORS blips, and timeouts should retry the built-in scanner.
    }
    if (attempt < GRADER_API_ATTEMPTS) {
      await sleep(attempt * 1200);
    }
  }

  return lastClientError;
}

export async function gradeWebsite(input: {
  url: string;
  keyword?: string;
  businessName?: string;
}): Promise<GradeReport | GradeError> {
  const normalized = normalizeWebsite(input.url);
  if (!normalized) {
    return { ok: false, error: "Enter a website like yourbrand.com" };
  }
  const keyword = input.keyword?.trim() || "";
  const businessName = input.businessName?.trim() || "";

  await wakeGraderApi();
  const apiReport = await gradeWithApi(normalized, keyword, businessName);
  if (apiReport) return apiReport;

  const pageSpeedReport = await gradeWithPageSpeed(normalized, keyword, businessName);
  if (pageSpeedReport.ok) return pageSpeedReport;

  const retryReport = await gradeWithApi(normalized, keyword, businessName);
  if (retryReport) return retryReport;

  return { ok: false, error: FRIENDLY_SCAN_ERROR };
}

export async function submitGraderLead(lead: GradeLead): Promise<LeadSubmitResult> {
  try {
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "New BrandOS Website Grader Lead",
        _template: "table",
        _replyto: lead.email,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        url: lead.website,
        keyword: lead.keyword || lead.detectedService || "Not provided",
        detectedCity: lead.detectedCity || NOT_DETECTED,
        detectedService: lead.detectedService || NOT_DETECTED,
        letterGrade: lead.grade,
        overallScore: String(lead.score),
        topFailedChecks: lead.topIssues.join(" | ") || "None listed",
        Name: lead.name,
        Email: lead.email,
        Phone: lead.phone,
        "Website URL": lead.website,
        "Detected Location / City": lead.detectedCity || NOT_DETECTED,
        "Detected Main Service / Keyword": lead.detectedService || NOT_DETECTED,
        "Inferred Local Keyword": lead.keyword || "Not provided",
        "Letter Grade": lead.grade,
        "Overall Score": String(lead.score),
        "Top Failed Checks": lead.topIssues.join(" | ") || "None listed",
      }),
    });

    const raw = await response.text();
    let data: { success?: unknown; message?: unknown } | null = null;
    try {
      data = raw ? (JSON.parse(raw) as { success?: unknown; message?: unknown }) : null;
    } catch {
      data = null;
    }

    const accepted = data?.success === true || data?.success === "true";
    if (!response.ok || !data || !accepted) {
      const message =
        typeof data?.message === "string" && data.message.trim()
          ? data.message.trim()
          : "We could not send your details. Please try again.";
      return { ok: false, error: message };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your connection and try again." };
  }
}

export function unlockStorageKey(url: string): string {
  return `${GRADER_UNLOCK_PREFIX}${url}`;
}
