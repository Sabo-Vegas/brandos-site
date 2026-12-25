import Link from "next/link";

export function MobileCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-obsidian/90 p-3 backdrop-blur md:hidden">
      <Link href="/quiz/marketing" className="btn-primary inline-flex w-full">
        Take the 60-Second Quiz →
      </Link>
    </div>
  );
}
