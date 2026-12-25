import Link from "next/link";
import { BOOKING_URL, QUIZ_PATH } from "@/lib/leads";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate">
            Your whole marketing department. One hire. You approve every draft. You own the accounts.
          </p>
          <a href={PHONE_TEL} className="mt-3 inline-flex text-sm font-semibold text-ink hover:text-coral">
            {PHONE_DISPLAY}
          </a>
        </div>
        <div className="flex flex-col gap-2 text-sm text-slate">
          <a href={PHONE_TEL} className="hover:text-ink">
            Call {PHONE_DISPLAY}
          </a>
          <Link href={QUIZ_PATH} className="hover:text-ink">
            60-second quiz
          </Link>
          <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
            Book a 15-min strategy call
          </a>
          <Link href="/nightlife/" className="hover:text-ink">
            Nightlife & Events
          </Link>
          <Link href="/grader/" className="hover:text-ink">
            Free Website Grader
          </Link>
          <Link href="/#pricing" className="hover:text-ink">
            Pricing
          </Link>
          <Link href="/#faq" className="hover:text-ink">
            FAQ
          </Link>
          <Link href={QUIZ_PATH} className="hover:text-ink">
            Get started
          </Link>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-24 text-xs text-slate sm:px-6 lg:pb-10">
        © 2026 BrandOS · brandos.ai. Quiz answers are used to prepare your Brand DNA and plan.
      </div>
    </footer>
  );
}
