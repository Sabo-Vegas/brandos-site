export const COOKIE_CONSENT_KEY = "brandos_cookie_consent";
export const COOKIE_CONSENT_EVENT = "brandos-cookie-consent";
export const COOKIE_CONSENT_MAX_AGE = 31_536_000;

export type CookieConsentValue = "all" | "essential";

export function isCookieConsentValue(value: string | null | undefined): value is CookieConsentValue {
  return value === "all" || value === "essential";
}

function readCookieValue(): CookieConsentValue | null {
  if (typeof document === "undefined") return null;
  const cookieMatch = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_CONSENT_KEY}=`));
  const cookieValue = cookieMatch ? decodeURIComponent(cookieMatch.slice(COOKIE_CONSENT_KEY.length + 1)) : "";
  return isCookieConsentValue(cookieValue) ? cookieValue : null;
}

function readStoredValue(): CookieConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    return isCookieConsentValue(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function readCookieConsent(): CookieConsentValue | null {
  const cookieValue = readCookieValue();
  if (cookieValue) return cookieValue;
  const stored = readStoredValue();
  if (stored && typeof document !== "undefined") {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_CONSENT_KEY}=${stored}; max-age=${COOKIE_CONSENT_MAX_AGE}; path=/; SameSite=Lax${secure}`;
  }
  return stored;
}

export function writeCookieConsent(value: CookieConsentValue): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_CONSENT_KEY}=${value}; max-age=${COOKIE_CONSENT_MAX_AGE}; path=/; SameSite=Lax${secure}`;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
  } catch {
    // The cookie still persists the choice if storage is unavailable.
  }
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}

export function subscribeCookieConsent(onStoreChange: () => void): () => void {
  window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}
