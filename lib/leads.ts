import type { QuizAnswers, QuizResult } from "@/lib/quiz";

export const LEAD_INBOX = "webandappbuildersvegas@gmail.com";
export const FORMSUBMIT_TOKEN = "6c51f79bf0b13022148cf99c0c5ca61a";
export const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`;
export const BOOKING_URL =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ04kN8CTJ1Yw64qzONhrh4spRgyse7s09VeXoY1j4jrRZDX-HedvPFzg8-grNn-NyRYseMwi9ey";
export const PRICING_URL = "https://brandos.webandappbuilders.com/#pricing";
export const QUIZ_PATH = "/quiz/marketing/";

export type LeadSubmitResult = { ok: true } | { ok: false; error: string };

function isAccepted(success: unknown): boolean {
  return success === true || success === "true";
}

export function buildLeadPayload(answers: QuizAnswers, result: QuizResult) {
  return {
    _subject: "New BrandOS Marketing Lead",
    _template: "table",
    _replyto: answers.email,
    Name: answers.name,
    Email: answers.email,
    Phone: answers.phone,
    "Website URL": answers.website || "Not provided",
    "Business Type": answers.businessType,
    Goal: answers.goal,
    Channels: answers.channels.join(", "),
    "Monthly Budget": answers.spend,
    "Recommended Tier": `${result.tierName} (${result.tierPrice})`,
  };
}

export function leadMailtoHref(answers: QuizAnswers, result?: QuizResult | null): string {
  const lines = [
    `Name: ${answers.name}`,
    `Email: ${answers.email}`,
    `Phone: ${answers.phone}`,
    `Website URL: ${answers.website || "Not provided"}`,
    `Business Type: ${answers.businessType}`,
    `Goal: ${answers.goal}`,
    `Channels: ${answers.channels.join(", ")}`,
    `Monthly Budget: ${answers.spend}`,
  ];
  if (result) {
    lines.push(`Recommended Tier: ${result.tierName} (${result.tierPrice})`);
  }
  const params = new URLSearchParams({
    subject: "New BrandOS Marketing Lead",
    body: lines.join("\n"),
  });
  return `mailto:${LEAD_INBOX}?${params.toString()}`;
}

export async function submitMarketingLead(
  answers: QuizAnswers,
  result: QuizResult,
): Promise<LeadSubmitResult> {
  try {
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(buildLeadPayload(answers, result)),
    });

    const raw = await response.text();
    let data: { success?: unknown; message?: unknown } | null = null;
    try {
      data = raw ? (JSON.parse(raw) as { success?: unknown; message?: unknown }) : null;
    } catch {
      data = null;
    }

    if (!response.ok || !data || !isAccepted(data.success)) {
      const message =
        typeof data?.message === "string" && data.message.trim()
          ? data.message.trim()
          : "We could not send your details. Please try again.";
      return { ok: false, error: message };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Network error. Check your connection and try again.",
    };
  }
}
