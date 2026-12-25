import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label="BrandOS home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-charcoal ring-1 ring-line">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            fill="#F8FAFC"
            fillRule="evenodd"
            d="M3.4 16.2V3.8h5.1c2.5 0 4 1.3 4 3.2 0 1.2-.6 2.1-1.7 2.6 1.4.5 2.2 1.5 2.2 2.9 0 2.1-1.6 3.7-4.3 3.7H3.4Zm2.1-6.7h2.5c1.1 0 1.7-.5 1.7-1.4s-.6-1.4-1.7-1.4H5.5v2.8Zm0 4.6h2.8c1.2 0 1.9-.6 1.9-1.5s-.7-1.5-1.9-1.5H5.5v3Z"
          />
          <rect x="14.2" y="4.2" width="2.4" height="2.4" rx="0.6" fill="#10B981" />
          <rect x="14.2" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#22D3EE" />
          <rect x="14.2" y="13.4" width="2.4" height="2.4" rx="0.6" fill="#10B981" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight">
          Brand<span className="text-emerald">OS</span>
        </span>
      )}
    </Link>
  );
}
