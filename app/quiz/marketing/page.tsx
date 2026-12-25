import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizFunnel } from "@/components/QuizFunnel";

export const metadata: Metadata = {
  title: "BrandOS quiz — Brand DNA and a 30-day plan",
  description: "Answer six questions and get a draft Brand DNA, a recommended BrandOS tier, and three sample ideas.",
};

export default function MarketingQuizPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center px-4 text-slate">Loading the quiz…</main>
      }
    >
      <QuizFunnel />
    </Suspense>
  );
}
