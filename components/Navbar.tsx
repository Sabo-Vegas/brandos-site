"use client";

import Link from "next/link";

import { useState } from "react";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/site";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#creates", label: "What We Create" },
  { href: "/#channels", label: "Channels" },
  { href: "/nightlife/", label: "Nightlife & Events" },
  { href: "/grader/", label: "Free Grader" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/90 bg-[#050706]/78 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-5 text-sm text-slate lg:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={PHONE_TEL}
            className="whitespace-nowrap text-sm font-semibold text-ink transition hover:text-lime"
          >
            {PHONE_DISPLAY}
          </a>
          <Link href="/quiz/marketing/" className="btn-primary hidden px-4 text-sm lg:inline-flex">
            See Your Growth Plan →
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">Menu</span>
            <span className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-4 bg-ink" />
              <span className="block h-0.5 w-4 bg-ink" />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-line bg-surface px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-2 py-2 text-base text-ink"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <a
              href={PHONE_TEL}
              className="rounded-xl px-2 py-2 text-base font-semibold text-ink"
              onClick={() => setOpen(false)}
            >
              Call {PHONE_DISPLAY}
            </a>
            <Link href="/quiz/marketing/" className="btn-primary mt-1 inline-flex" onClick={() => setOpen(false)}>
              See Your Growth Plan →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
