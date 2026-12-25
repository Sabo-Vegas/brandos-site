import Link from "next/link";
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
        </div>
        <div className="flex flex-col gap-2 text-sm text-slate">
          <Link href="/quiz/marketing" className="hover:text-ink">
            60-second quiz
          </Link>
          <Link href="/#pricing" className="hover:text-ink">
            Pricing
          </Link>
          <Link href="/#faq" className="hover:text-ink">
            FAQ
          </Link>
          <a href="mailto:hello@brandos.ai" className="hover:text-ink">
            hello@brandos.ai
          </a>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-24 text-xs text-slate sm:px-6 md:pb-10">
        © 2026 BrandOS · brandos.ai. Quiz answers are used to prepare your Brand DNA and plan.
      </div>
    </footer>
  );
}
