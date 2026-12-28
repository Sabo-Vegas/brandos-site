"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  readCookieConsent,
  subscribeCookieConsent,
  writeCookieConsent,
  type CookieConsentValue,
} from "@/lib/cookieConsent";

function hasMobileCta(pathname: string | null): boolean {
  return pathname === "/" || pathname === "/nightlife" || pathname === "/nightlife/";
}

function getClientConsent(): CookieConsentValue | "unset" {
  return readCookieConsent() ?? "unset";
}

function getServerConsent(): CookieConsentValue | "unset" | "ssr" {
  return "ssr";
}

function subscribeHydration(): () => void {
  return () => {};
}

export function CookieBanner() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeCookieConsent, getClientConsent, getServerConsent);
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);

  function choose(value: CookieConsentValue) {
    writeCookieConsent(value);
  }

  if (!hydrated || consent !== "unset") return null;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-50 px-3 pb-3 ${
        hasMobileCta(pathname) ? "bottom-[4.75rem] lg:bottom-0" : "bottom-0"
      }`}
    >
      <div
        className="card pointer-events-auto mx-auto flex max-w-6xl flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4"
        role="dialog"
        aria-label="Cookie consent"
        aria-live="polite"
      >
        <p className="text-sm leading-5 text-slate">
          We use cookies to improve site performance, analytics, and your experience.
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            className="btn-ghost inline-flex min-h-10 flex-1 px-3 text-sm sm:flex-none"
            onClick={() => choose("essential")}
          >
            Essential Only
          </button>
          <button
            type="button"
            className="btn-primary inline-flex min-h-10 flex-1 px-3 text-sm sm:flex-none"
            onClick={() => choose("all")}
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
