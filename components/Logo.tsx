import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label="BrandOS home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-[#07110a] shadow-[0_8px_18px_rgba(200,255,61,0.28)]">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            fill="#07110a"
            fillRule="evenodd"
            d="M3.4 16.2V3.8h5.1c2.5 0 4 1.3 4 3.2 0 1.2-.6 2.1-1.7 2.6 1.4.5 2.2 1.5 2.2 2.9 0 2.1-1.6 3.7-4.3 3.7H3.4Zm2.1-6.7h2.5c1.1 0 1.7-.5 1.7-1.4s-.6-1.4-1.7-1.4H5.5v2.8Zm0 4.6h2.8c1.2 0 1.9-.6 1.9-1.5s-.7-1.5-1.9-1.5H5.5v3Z"
          />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight text-ink">
          Brand<span className="text-lime">OS</span>
        </span>
      )}
    </Link>
  );
}
