import Link from "next/link";

export function MobileCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#050706]/92 p-3 backdrop-blur lg:hidden">
      <Link href="/quiz/marketing/" className="btn-primary inline-flex w-full">
        See Your Growth Plan Free →
      </Link>
    </div>
  );
}
